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
const QUOTE_LOOKBACK_DAYS = 7;
const SUPPORTED_TYPES = new Set(['ETF', 'EQUITY']);
const UNKNOWN_SYMBOL_REASON = 'No data found';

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

  if (error instanceof Error && error.message.includes(UNKNOWN_SYMBOL_REASON)) {
    return new MarketDataError('notFound', 'Market data provider does not know the symbol');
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

interface ChartMeta {
  regularMarketPrice?: number;
  currency?: string;
  regularMarketTime?: Date;
  longName?: string;
  shortName?: string;
}

const toQuote = (meta: ChartMeta): Quote | null => {
  if (typeof meta.regularMarketPrice !== 'number' || !meta.currency) {
    return null;
  }

  return {
    price: normalizePrice(meta.regularMarketPrice, meta.currency),
    currency: normalizeCurrency(meta.currency),
    asOf: (meta.regularMarketTime ?? new Date()).toISOString(),
    name: meta.longName ?? meta.shortName ?? undefined,
  };
};

// One unknown symbol must not hide the others, but a batch lost entirely to errors is an outage.
const rejectIfOutage = (settled: PromiseSettledResult<unknown>[]) => {
  if (settled.some(result => result.status === 'fulfilled')) {
    return;
  }

  const outage = settled
    .map(result => (result as PromiseRejectedResult).reason as MarketDataError)
    .find(error => error.kind !== 'notFound');

  if (outage) {
    throw outage;
  }
};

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

  // Built on chart rather than quote: quote needs a crumb that Yahoo rate-limits for hosted servers.
  async getQuotes(symbols: string[]): Promise<Record<string, Quote>> {
    const today = todayIso(new Date());
    const from = addDaysIso(today, -QUOTE_LOOKBACK_DAYS);
    const settled = await Promise.allSettled(
      symbols.map(async symbol => {
        const chart = await this.fetchDailyChart(symbol, from, today);

        return toQuote(chart.meta);
      })
    );

    rejectIfOutage(settled);

    return Object.fromEntries(
      settled.flatMap((result, index) =>
        result.status === 'fulfilled' && result.value ? [[symbols[index], result.value]] : []
      )
    );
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
