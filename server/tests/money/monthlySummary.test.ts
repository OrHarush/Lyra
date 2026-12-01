import { describe, expect, it } from 'vitest';

import { summarizeSingleMonth, summarizeWholeYear } from '../../src/utils/transaction';
import {
  ACCOUNT_ID,
  creditCard,
  expense,
  income,
  OTHER_ACCOUNT_ID,
  transfer,
} from '../balance/fixtures';

const NOVEMBER = 10;

describe('summarizeSingleMonth', () => {
  it('splits income and expenses of the month, in cents', () => {
    const result = summarizeSingleMonth(
      [income(5000, '2026-11-01'), expense(120.5, '2026-11-15'), expense(30, '2026-11-30')],
      2026,
      NOVEMBER
    );

    expect(result).toEqual({ monthlyIncome: 500000, monthlyExpenses: 15050 });
  });

  it('returns zeros for a month without rows', () => {
    expect(summarizeSingleMonth([expense(10, '2026-10-31')], 2026, NOVEMBER)).toEqual({
      monthlyIncome: 0,
      monthlyExpenses: 0,
    });
  });

  it('includes the first and last day of the month and excludes the neighbours', () => {
    const result = summarizeSingleMonth(
      [
        expense(1, '2026-10-31'),
        expense(2, '2026-11-01'),
        expense(4, '2026-11-30'),
        expense(8, '2026-12-01'),
      ],
      2026,
      NOVEMBER
    );

    expect(result.monthlyExpenses).toBe(600);
  });

  it('keeps transfers out of income and expenses when no account is selected', () => {
    const result = summarizeSingleMonth(
      [transfer(900, '2026-11-10', ACCOUNT_ID, OTHER_ACCOUNT_ID), income(100, '2026-11-02')],
      2026,
      NOVEMBER
    );

    expect(result).toEqual({ monthlyIncome: 10000, monthlyExpenses: 0 });
  });

  it('books a transfer as an expense on the sending account and income on the receiving one', () => {
    const rows = [transfer(900, '2026-11-10', ACCOUNT_ID, OTHER_ACCOUNT_ID)];

    expect(summarizeSingleMonth(rows, 2026, NOVEMBER, ACCOUNT_ID)).toEqual({
      monthlyIncome: 0,
      monthlyExpenses: 90000,
    });
    expect(summarizeSingleMonth(rows, 2026, NOVEMBER, OTHER_ACCOUNT_ID)).toEqual({
      monthlyIncome: 90000,
      monthlyExpenses: 0,
    });
  });

  it('only counts rows of the selected account', () => {
    const result = summarizeSingleMonth(
      [
        expense(10, '2026-11-05'),
        expense(99, '2026-11-05', { account: { _id: OTHER_ACCOUNT_ID } as never }),
      ],
      2026,
      NOVEMBER,
      ACCOUNT_ID
    );

    expect(result.monthlyExpenses).toBe(1000);
  });

  it('assigns a card purchase before the billing day to the previous budget month', () => {
    const card = creditCard(10);
    const result = summarizeSingleMonth(
      [expense(50, '2026-12-05', { paymentMethod: card }), expense(70, '2026-12-10', { paymentMethod: card })],
      2026,
      NOVEMBER
    );

    expect(result.monthlyExpenses).toBe(5000);
  });

  it('honours belongToPreviousMonth', () => {
    const result = summarizeSingleMonth(
      [expense(40, '2026-12-01', { belongToPreviousMonth: true })],
      2026,
      NOVEMBER
    );

    expect(result.monthlyExpenses).toBe(4000);
  });

  it('rolls January rows flagged as previous month back into December of the prior year', () => {
    const result = summarizeSingleMonth(
      [expense(40, '2027-01-02', { belongToPreviousMonth: true })],
      2026,
      11
    );

    expect(result.monthlyExpenses).toBe(4000);
  });
});

describe('summarizeWholeYear', () => {
  it('always returns twelve buckets, empty months included', () => {
    const buckets = summarizeWholeYear([], 2026);

    expect(buckets).toHaveLength(12);
    expect(buckets.every(b => b.monthlyIncome === 0 && b.monthlyExpenses === 0)).toBe(true);
  });

  it('buckets rows into their budget month and ignores other years', () => {
    const buckets = summarizeWholeYear(
      [
        income(1000, '2026-01-15'),
        expense(10, '2026-01-31'),
        expense(20, '2026-02-01'),
        expense(30, '2025-12-31'),
        expense(40, '2027-01-01'),
      ],
      2026
    );

    expect(buckets[0]).toMatchObject({ monthlyIncome: 100000, monthlyExpenses: 1000 });
    expect(buckets[1].monthlyExpenses).toBe(2000);
    expect(buckets.reduce((sum, b) => sum + b.monthlyExpenses, 0)).toBe(3000);
  });

  it('keeps transfers out of the yearly totals without an account', () => {
    const buckets = summarizeWholeYear(
      [transfer(500, '2026-03-03', ACCOUNT_ID, OTHER_ACCOUNT_ID)],
      2026
    );

    expect(buckets[2]).toMatchObject({ monthlyIncome: 0, monthlyExpenses: 0 });
  });

  it('books a transfer per account in the yearly totals', () => {
    const rows = [transfer(500, '2026-03-03', ACCOUNT_ID, OTHER_ACCOUNT_ID)];

    expect(summarizeWholeYear(rows, 2026, ACCOUNT_ID)[2]).toMatchObject({
      monthlyIncome: 0,
      monthlyExpenses: 50000,
    });
    expect(summarizeWholeYear(rows, 2026, OTHER_ACCOUNT_ID)[2]).toMatchObject({
      monthlyIncome: 50000,
      monthlyExpenses: 0,
    });
  });

  it('does not drift when adding many cent amounts', () => {
    const rows = Array.from({ length: 1000 }, () => expense(0.1, '2026-06-10'));

    expect(summarizeWholeYear(rows, 2026)[5].monthlyExpenses).toBe(10000);
  });
});
