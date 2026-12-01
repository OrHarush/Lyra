import YahooFinance from 'yahoo-finance2';

import { addDaysIso, todayIso } from '../isoDate';
import { isAgorot, normalizeCurrency, normalizePrice } from './currencyNormalization';
import {
  DailyClose,
  MarketDataError,
  MarketDataProvider,
  Quote,
  SymbolSearchResult,
} from './MarketDataProvider';

type YahooClient = InstanceType<typeof YahooFinance>;

const REQUEST_TIMEOUT_MS = 5000;
const QUOTE_FALLBACK_LOOKBACK_DAYS = 7;
const SUPPORTED_TYPES = new Set(['ETF', 'EQUITY']);

const withTimeout = <T>(request: Promise<T>): Promise<T> => {
  let timer: NodeJS.Timeout;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new MarketDataError('timeout', 'Market data request timed out')),
      REQUEST_TIMEOUT_MS
    );
  });

  return Promise.race([request, timeout]).finally(() => clearTimeout(timer));
};

const toMarketDataError = (error: unknown) => {
  if (error instanceof MarketDataError) {
    return error;
  }

  return new MarketDataError('upstream', 'Market data provider failed');
};

// Callers only ever see the generic error, so this log is the one trace of Yahoo's actual reason.
const logYahooFailure = (operation: string, error: unknown) => {
  const reason = error instanceof Error ? `${error.name}: ${error.message}` : String(error);

  console.error(`[market-data] Yahoo ${operation} failed: ${reason}`);
};

const guarded = async <T>(operation: string, request: () => Promise<T>) => {
  try {
    return await withTimeout(request());
  } catch (error) {
    logYahooFailure(operation, error);

    throw toMarketDataError(error);
  }
};

interface RawQuote {
  regularMarketPrice?: number;
  currency?: string;
  regularMarketTime?: Date;
  longName?: string;
  shortName?: string;
}

const toQuote = (raw: RawQuote): Quote | null => {
  if (typeof raw.regularMarketPrice !== 'number' || !raw.currency) {
    return null;
  }

  return {
    price: normalizePrice(raw.regularMarketPrice, raw.currency),
    currency: normalizeCurrency(raw.currency),
    asOf: (raw.regularMarketTime ?? new Date()).toISOString(),
    name: raw.longName ?? raw.shortName ?? undefined,
  };
};

const toQuotesBySymbol = (entries: (readonly [string, RawQuote])[]) =>
  Object.fromEntries(
    entries.flatMap(([symbol, raw]) => {
      const quote = toQuote(raw);

      return quote ? [[symbol, quote] as const] : [];
    })
  );

// Yahoo stamps daily bars at the exchange's local open; formatting in that zone keeps the calendar day right.
const toExchangeDate = (instant: Date, timeZone: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone }).format(instant);

export class YahooMarketDataProvider implements MarketDataProvider {
  constructor(
    private readonly yahoo: YahooClient = new YahooFinance({ suppressNotices: ['yahooSurvey'] })
  ) {}

  async searchSymbols(query: string): Promise<SymbolSearchResult[]> {
    const found = await guarded('search', () =>
      this.yahoo.search(query, { quotesCount: 10, newsCount: 0 })
    );
    const candidates = found.quotes.flatMap(item => {
      const symbol = 'symbol' in item ? String(item.symbol) : null;
      const quoteType = 'quoteType' in item ? String(item.quoteType) : null;

      if (!symbol || !quoteType || !SUPPORTED_TYPES.has(quoteType)) {
        return [];
      }

      return [{ symbol, quoteType, item }];
    });
    const currencies = await this.fetchCurrencies(candidates.map(candidate => candidate.symbol));

    return candidates.map(({ symbol, quoteType, item }) => ({
      symbol,
      name: String(
        ('longname' in item && item.longname) || ('shortname' in item && item.shortname) || symbol
      ),
      exchange: String(
        ('exchDisp' in item && item.exchDisp) || ('exchange' in item && item.exchange) || ''
      ),
      currency: currencies[symbol] ?? null,
      type: quoteType === 'ETF' ? ('ETF' as const) : ('EQUITY' as const),
    }));
  }

  async getQuotes(symbols: string[]): Promise<Record<string, Quote>> {
    if (symbols.length === 0) {
      return {};
    }

    // Yahoo's quote endpoint needs a cookie and crumb that it can refuse to hosted servers; chart needs neither.
    return this.getLiveQuotes(symbols).catch(() => this.getChartQuotes(symbols));
  }

  async getDailyCloses(symbol: string, from: string, to: string): Promise<DailyClose[]> {
    const chart = await this.fetchDailyChart(symbol, from, to);
    const timeZone = chart.meta.exchangeTimezoneName ?? 'UTC';
    const quotedInAgorot = isAgorot(chart.meta.currency ?? '');

    return chart.quotes.flatMap(bar =>
      typeof bar.close === 'number'
        ? [
            {
              date: toExchangeDate(bar.date, timeZone),
              close: quotedInAgorot ? normalizePrice(bar.close, 'ILA') : bar.close,
            },
          ]
        : []
    );
  }

  private async getLiveQuotes(symbols: string[]) {
    const results = await guarded('quote', () => this.yahoo.quote(symbols));

    return toQuotesBySymbol(
      results.map(result => [String(result.symbol), result as RawQuote] as const)
    );
  }

  // One unknown symbol must not hide the others, but an empty-handed batch is an outage.
  private async getChartQuotes(symbols: string[]) {
    const today = todayIso(new Date());
    const from = addDaysIso(today, -QUOTE_FALLBACK_LOOKBACK_DAYS);
    const settled = await Promise.allSettled(
      symbols.map(async symbol => {
        const chart = await this.fetchDailyChart(symbol, from, today);

        return [symbol, chart.meta] as const;
      })
    );
    const loaded = settled.flatMap(result => (result.status === 'fulfilled' ? [result.value] : []));

    if (loaded.length === 0) {
      throw toMarketDataError((settled[0] as PromiseRejectedResult).reason);
    }

    return toQuotesBySymbol(loaded);
  }

  private fetchDailyChart(symbol: string, from: string, to: string) {
    return guarded(`chart ${symbol}`, () =>
      this.yahoo.chart(symbol, {
        period1: from,
        period2: addDaysIso(to, 1),
        interval: '1d',
      })
    );
  }

  private async fetchCurrencies(symbols: string[]) {
    const quotes = await this.getQuotes(symbols).catch(() => ({}) as Record<string, Quote>);

    return Object.fromEntries(
      Object.entries(quotes).map(([symbol, quote]) => [symbol, quote.currency])
    );
  }
}
