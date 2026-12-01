import { describe, expect, it } from 'vitest';

import {
  buildProjectionPoints,
  projectFinalValue,
  requiredMonthlyContribution,
} from '../../src/utils/goalProjection';

describe('requiredMonthlyContribution', () => {
  it('splits the remainder over the months with no return, rounded up to a whole unit', () => {
    expect(requiredMonthlyContribution(0, 100000, 3, 0)).toBe(33400);
  });

  it('is zero once the target is reached or exceeded', () => {
    expect(requiredMonthlyContribution(100000, 100000, 12, 5)).toBe(0);
    expect(requiredMonthlyContribution(150000, 100000, 12, 5)).toBe(0);
  });

  it('asks for the whole remainder when the deadline has passed', () => {
    expect(requiredMonthlyContribution(40000, 100000, 0, 5)).toBe(60000);
    expect(requiredMonthlyContribution(40000, 100000, -3, 5)).toBe(60000);
  });

  it('asks for less when the money grows', () => {
    const withoutReturn = requiredMonthlyContribution(0, 1200000, 12, 0);
    const withReturn = requiredMonthlyContribution(0, 1200000, 12, 8);

    expect(withReturn).toBeLessThan(withoutReturn);
  });

  it('never goes negative when growth alone covers the target', () => {
    expect(requiredMonthlyContribution(1000000, 1000001, 120, 20)).toBeGreaterThanOrEqual(0);
  });

  it('rounds up, so the contributions never fall short of the target', () => {
    const required = requiredMonthlyContribution(0, 100000, 7, 0);

    expect(required % 100).toBe(0);
    expect(required * 7).toBeGreaterThanOrEqual(100000);
  });
});

describe('projectFinalValue', () => {
  it('returns the current value with no months left', () => {
    expect(projectFinalValue(5000, 100, 0, 5)).toBe(5000);
  });

  it('adds contributions linearly at 0% return', () => {
    expect(projectFinalValue(1000, 100, 6, 0)).toBe(1600);
  });

  it('compounds monthly', () => {
    expect(projectFinalValue(100000, 0, 12, 12)).toBeCloseTo(100000 * Math.pow(1.01, 12), 6);
  });
});

describe('buildProjectionPoints', () => {
  const start = new Date(Date.UTC(2026, 10, 1));

  it('labels projected points with consecutive months across the year boundary', () => {
    const points = buildProjectionPoints(0, 100, 3, 0, [], start);

    expect(points.map(p => p.date)).toEqual(['2026-12', '2027-01', '2027-02']);
  });

  it('keeps past contributions as a running actual total, sorted by month', () => {
    const points = buildProjectionPoints(
      300,
      0,
      0,
      0,
      [
        { month: '2026-10', amount: 200 },
        { month: '2026-09', amount: 100 },
      ],
      start
    );

    expect(points).toEqual([
      { date: '2026-09', value: 100, type: 'actual' },
      { date: '2026-10', value: 300, type: 'actual' },
    ]);
  });
});
