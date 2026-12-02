import { Announcement } from '@lyra/shared';
import { describe, expect, it } from 'vitest';

import { selectVisibleAnnouncements } from '../../src/services/announcements/selectVisibleAnnouncements';

const announcement = (id: string, publishedAt: string): Announcement =>
  ({ id, publishedAt, destination: { kind: 'route', path: '/x' } }) as unknown as Announcement;

const ids = (list: Announcement[]) => list.map(({ id }) => id);

const LONG_AGO = new Date('2020-01-01T00:00:00.000Z');

describe('selectVisibleAnnouncements', () => {
  const published = announcement('a', '2026-12-03T08:00:00.000Z');

  it('hides an announcement before it is published', () => {
    const result = selectVisibleAnnouncements(
      [published],
      LONG_AGO,
      new Date('2026-12-03T07:59:59.000Z')
    );

    expect(result).toEqual([]);
  });

  it('shows it from the publish moment', () => {
    const result = selectVisibleAnnouncements(
      [published],
      LONG_AGO,
      new Date('2026-12-03T08:00:00.000Z')
    );

    expect(ids(result)).toEqual(['a']);
  });

  it('shows it until just before 30 days have passed and hides it after', () => {
    const lastMoment = new Date('2027-01-02T07:59:59.000Z');
    const expired = new Date('2027-01-02T08:00:00.000Z');

    expect(ids(selectVisibleAnnouncements([published], LONG_AGO, lastMoment))).toEqual(['a']);
    expect(selectVisibleAnnouncements([published], LONG_AGO, expired)).toEqual([]);
  });

  it('never shows it to someone who signed up after it was published', () => {
    const now = new Date('2026-12-10T00:00:00.000Z');

    expect(
      selectVisibleAnnouncements([published], new Date('2026-12-04T00:00:00.000Z'), now)
    ).toEqual([]);
    expect(
      selectVisibleAnnouncements([published], new Date('2026-12-03T08:00:00.000Z'), now)
    ).toEqual([]);
  });

  it('shows at most three, newest first', () => {
    const catalog = [
      announcement('oldest', '2026-12-01T00:00:00.000Z'),
      announcement('newest', '2026-12-05T00:00:00.000Z'),
      announcement('middle', '2026-12-03T00:00:00.000Z'),
      announcement('second', '2026-12-04T00:00:00.000Z'),
    ];

    const result = selectVisibleAnnouncements(
      catalog,
      LONG_AGO,
      new Date('2026-12-10T00:00:00.000Z')
    );

    expect(ids(result)).toEqual(['newest', 'second', 'middle']);
  });

  it('keeps catalog order for announcements published together', () => {
    const catalog = [
      announcement('first', '2026-12-03T08:00:00.000Z'),
      announcement('second', '2026-12-03T08:00:00.000Z'),
    ];

    const result = selectVisibleAnnouncements(
      catalog,
      LONG_AGO,
      new Date('2026-12-10T00:00:00.000Z')
    );

    expect(ids(result)).toEqual(['first', 'second']);
  });
});
