import YahooFinance from 'yahoo-finance2';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { normalizeCurrency, normalizePrice } from '../../src/services/investments/marketData/currencyNormalization';
import { YahooMarketDataProvider } from '../../src/services/investments/marketData/YahooMarketDataProvider';

const fakeYahoo = (overrides: Record<string, unknown>) =>
  overrides as unknown as InstanceType<typeof YahooFinance>;

const bar = (date: string, close: number) => ({ date: new Date(`${date}T08:00:00Z`), close });

const refuseCrumb = async () => {
  throw new Error('Failed to get crumb, status 429');
};

describe('currency normalization', () => {
  it('turns agorot into shekels and leaves other currencies alone', () => {
    expect(normalizePrice(501600, 'ILA')).toBe(5016);
    expect(normalizeCurrency('ILA')).toBe('ILS');
    expect(normalizePrice(762.4, 'USD')).toBe(762.4);
    expect(normalizeCurrency('USD')).toBe('USD');
    expect(normalizePrice(3.355, 'ILS')).toBe(3.355);
  });
});

describe('YahooMarketDataProvider', () => {
  it('divides TASE quotes by 100 and reports ILS, but not dollar quotes', async () => {
    const provider = new YahooMarketDataProvider(
      fakeYahoo({
        quote: async () => [
          {
            symbol: 'KSM-F80.TA',
            regularMarketPrice: 26300,
            currency: 'ILA',
            regularMarketTime: new Date('2026-11-20T11:32:03Z'),
            longName: 'KSM S&P',
          },
          { symbol: 'VOO', regularMarketPrice: 610.5, currency: 'USD' },
          { symbol: 'USDILS=X', regularMarketPrice: 3.355, currency: 'ILS' },
        ],
      })
    );

    const quotes = await provider.getQuotes(['KSM-F80.TA', 'VOO', 'USDILS=X']);

    expect(quotes['KSM-F80.TA']).toMatchObject({ price: 263, currency: 'ILS' });
    expect(quotes.VOO).toMatchObject({ price: 610.5, currency: 'USD' });
    expect(quotes['USDILS=X']).toMatchObject({ price: 3.355, currency: 'ILS' });
  });

  it('divides every historical close by 100 when the chart is quoted in agorot', async () => {
    const provider = new YahooMarketDataProvider(
      fakeYahoo({
        chart: async () => ({
          meta: { currency: 'ILA', exchangeTimezoneName: 'Asia/Jerusalem' },
          quotes: [bar('2026-11-18', 25000), bar('2026-11-19', 25500)],
        }),
      })
    );

    const closes = await provider.getDailyCloses('KSM-F80.TA', '2026-11-01', '2026-11-20');

    expect(closes.map(close => close.close)).toEqual([250, 255]);
  });

  it('leaves dollar chart closes untouched', async () => {
    const provider = new YahooMarketDataProvider(
      fakeYahoo({
        chart: async () => ({
          meta: { currency: 'USD', exchangeTimezoneName: 'America/New_York' },
          quotes: [bar('2026-11-18', 600.25)],
        }),
      })
    );

    const closes = await provider.getDailyCloses('VOO', '2026-11-01', '2026-11-20');

    expect(closes).toEqual([{ date: '2026-11-18', close: 600.25 }]);
  });

  it('reports shekel currency in search results for TASE listings', async () => {
    const provider = new YahooMarketDataProvider(
      fakeYahoo({
        search: async () => ({
          quotes: [
            { symbol: 'IS-FF701.TA', quoteType: 'ETF', longname: 'iShares NASDAQ 100', exchDisp: 'Tel Aviv' },
            { symbol: 'AAPL.XX', quoteType: 'OPTION' },
          ],
        }),
        quote: async () => [{ symbol: 'IS-FF701.TA', regularMarketPrice: 501600, currency: 'ILA' }],
      })
    );

    const results = await provider.searchSymbols('ishares');

    expect(results).toEqual([
      { symbol: 'IS-FF701.TA', name: 'iShares NASDAQ 100', exchange: 'Tel Aviv', currency: 'ILS', type: 'ETF' },
    ]);
  });

  it('maps a Yahoo failure to a market data error', async () => {
    const provider = new YahooMarketDataProvider(
      fakeYahoo({ quote: refuseCrumb, chart: refuseCrumb })
    );

    await expect(provider.getQuotes(['VOO'])).rejects.toMatchObject({ kind: 'upstream' });
  });
});

describe('YahooMarketDataProvider when the quote endpoint is refused', () => {
  const chartMeta: Record<string, object> = {
    'KSM-F80.TA': {
      currency: 'ILA',
      regularMarketPrice: 26300,
      regularMarketTime: new Date('2026-11-20T11:32:03Z'),
      longName: 'KSM S&P',
    },
    VOO: { currency: 'USD', regularMarketPrice: 610.5 },
  };
  const chart = async (symbol: string) => {
    if (!chartMeta[symbol]) {
      throw new Error('No data found, symbol may be delisted');
    }

    return { meta: chartMeta[symbol], quotes: [] };
  };

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('prices symbols from the chart, still converting agorot to shekels', async () => {
    const provider = new YahooMarketDataProvider(fakeYahoo({ quote: refuseCrumb, chart }));

    const quotes = await provider.getQuotes(['KSM-F80.TA', 'VOO']);

    expect(quotes['KSM-F80.TA']).toEqual({
      price: 263,
      currency: 'ILS',
      asOf: '2026-11-20T11:32:03.000Z',
      name: 'KSM S&P',
    });
    expect(quotes.VOO).toMatchObject({ price: 610.5, currency: 'USD' });
  });

  it('leaves out only the symbols the chart cannot price', async () => {
    const provider = new YahooMarketDataProvider(fakeYahoo({ quote: refuseCrumb, chart }));

    const quotes = await provider.getQuotes(['GONE', 'VOO']);

    expect(Object.keys(quotes)).toEqual(['VOO']);
  });

  it('still offers dollar funds in search results', async () => {
    const provider = new YahooMarketDataProvider(
      fakeYahoo({
        search: async () => ({ quotes: [{ symbol: 'VOO', quoteType: 'ETF' }] }),
        quote: refuseCrumb,
        chart,
      })
    );

    const results = await provider.searchSymbols('voo');

    expect(results).toMatchObject([{ symbol: 'VOO', currency: 'USD' }]);
  });

  it("logs Yahoo's own reason", async () => {
    const provider = new YahooMarketDataProvider(fakeYahoo({ quote: refuseCrumb, chart }));

    await provider.getQuotes(['VOO']);

    expect(console.error).toHaveBeenCalledWith(
      '[market-data] Yahoo quote failed: Error: Failed to get crumb, status 429'
    );
  });
});
