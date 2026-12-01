import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { describe, expect, it } from 'vitest';

import { isOccurrenceMonth } from '../../src/services/recurring/occurrence';
import {
  buildVirtualTransactions,
  clampedDate,
} from '../../src/services/transactions/buildVirtualTransactions';
import { day, monthlyExpenseTemplate } from '../balance/fixtures';

dayjs.extend(utc);

const iso = (date: Date) => date.toISOString().slice(0, 10);

describe('clampedDate', () => {
  it.each([
    [2026, 0, 31, '2026-01-31'],
    [2026, 1, 31, '2026-02-28'],
    [2028, 1, 31, '2028-02-29'],
    [2028, 1, 29, '2028-02-29'],
    [2026, 1, 29, '2026-02-28'],
    [2026, 3, 31, '2026-04-30'],
    [2026, 11, 31, '2026-12-31'],
  ])('year %i month %i day %i lands on %s', (year, month, dayOfMonth, expected) => {
    expect(iso(clampedDate(year, month, dayOfMonth))).toBe(expected);
  });

  it('returns midnight UTC so the result does not depend on the server timezone', () => {
    expect(clampedDate(2026, 2, 27).toISOString()).toBe('2026-03-27T00:00:00.000Z');
  });

  it('keeps the same day across the Israel DST switches', () => {
    expect(iso(clampedDate(2026, 2, 27))).toBe('2026-03-27');
    expect(iso(clampedDate(2026, 9, 25))).toBe('2026-10-25');
  });
});

describe('isOccurrenceMonth', () => {
  const start = day('2026-01-15');

  it('fires every month for Monthly, never before the start month', () => {
    expect(isOccurrenceMonth('Monthly', start, dayjs.utc('2025-12-01'))).toBe(false);
    expect(isOccurrenceMonth('Monthly', start, dayjs.utc('2026-01-31'))).toBe(true);
    expect(isOccurrenceMonth('Monthly', start, dayjs.utc('2026-02-01'))).toBe(true);
  });

  it('phases Bimonthly on the start month', () => {
    const months = ['2026-01-01', '2026-02-01', '2026-03-01', '2026-04-01'];

    expect(months.map(m => isOccurrenceMonth('Bimonthly', start, dayjs.utc(m)))).toEqual([
      true,
      false,
      true,
      false,
    ]);
  });

  it('fires Yearly once a year on the start month, across the year boundary', () => {
    expect(isOccurrenceMonth('Yearly', start, dayjs.utc('2026-06-01'))).toBe(false);
    expect(isOccurrenceMonth('Yearly', start, dayjs.utc('2027-01-01'))).toBe(true);
    expect(isOccurrenceMonth('Yearly', start, dayjs.utc('2028-01-01'))).toBe(true);
  });
});

describe('buildVirtualTransactions', () => {
  const build = (
    template = monthlyExpenseTemplate(100, 31, '2028-01-01'),
    from = '2028-01-01',
    to = '2028-06-01'
  ) => buildVirtualTransactions([template], [], day(from), day(to));

  it('clamps the 31st to each month length, leap February included', () => {
    expect(build().map(tx => iso(tx.date!))).toEqual([
      '2028-01-31',
      '2028-02-29',
      '2028-03-31',
      '2028-04-30',
      '2028-05-31',
    ]);
  });

  it('uses 28 days in a non-leap February', () => {
    const rows = build(monthlyExpenseTemplate(100, 31, '2026-01-01'), '2026-02-01', '2026-03-01');

    expect(rows.map(tx => iso(tx.date!))).toEqual(['2026-02-28']);
  });

  it('gives virtual rows a deterministic id and the template id', () => {
    const template = monthlyExpenseTemplate(100, 5, '2026-01-01');
    const [row] = buildVirtualTransactions([template], [], day('2026-03-01'), day('2026-04-01'));

    expect(row._id).toBe(`virtual-${template._id.toString()}-2026-2`);
    expect(row.templateId?.toString()).toBe(template._id.toString());
    expect(row.isVirtual).toBe(true);
  });

  it('stops at the end date month', () => {
    const template = monthlyExpenseTemplate(100, 10, '2026-01-01', { endDate: day('2026-03-31') });

    expect(build(template, '2026-01-01', '2026-12-01').map(tx => iso(tx.date!))).toEqual([
      '2026-01-10',
      '2026-02-10',
      '2026-03-10',
    ]);
  });

  it('skips months that already have a real row of the same template', () => {
    const template = monthlyExpenseTemplate(100, 10, '2026-01-01');
    const real = { templateId: template._id, date: day('2026-02-12') } as never;
    const rows = buildVirtualTransactions([template], [real], day('2026-01-01'), day('2026-04-01'));

    expect(rows.map(tx => iso(tx.date!))).toEqual(['2026-01-10', '2026-03-10']);
  });

  it('does not re-emit months up to lastGeneratedDate', () => {
    const template = monthlyExpenseTemplate(100, 10, '2026-01-01', {
      lastGeneratedDate: day('2026-02-10'),
    });

    expect(build(template, '2026-01-01', '2026-04-01').map(tx => iso(tx.date!))).toEqual([
      '2026-03-10',
    ]);
  });

  it('emits a yearly template once a year in a multi-year window', () => {
    const template = monthlyExpenseTemplate(100, 20, '2026-05-01', { frequency: 'Yearly' });

    expect(build(template, '2026-01-01', '2028-12-31').map(tx => iso(tx.date!))).toEqual([
      '2026-05-20',
      '2027-05-20',
      '2028-05-20',
    ]);
  });

  it('keeps every virtual row amount in cents untouched', () => {
    const template = monthlyExpenseTemplate(20, 1, '2026-01-01');

    expect(build(template, '2026-01-01', '2026-02-01')[0].amount).toBe(2000);
  });
});
