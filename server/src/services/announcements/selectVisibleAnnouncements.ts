import { Announcement, ANNOUNCEMENT_LIFETIME_DAYS, MAX_VISIBLE_ANNOUNCEMENTS } from '@lyra/shared';

const DAY_MS = 24 * 60 * 60 * 1000;

const isLive = (publishedAt: Date, now: Date) => {
  const expiresAt = publishedAt.getTime() + ANNOUNCEMENT_LIFETIME_DAYS * DAY_MS;

  return publishedAt <= now && now.getTime() < expiresAt;
};

// Only people who were already here when a feature was announced get the announcement;
// newer users meet the feature through regular onboarding.
const predatesAnnouncement = (signedUpAt: Date, publishedAt: Date) => signedUpAt < publishedAt;

export const selectVisibleAnnouncements = (
  catalog: readonly Announcement[],
  signedUpAt: Date,
  now: Date
) =>
  catalog
    .map((announcement, catalogIndex) => ({
      announcement,
      catalogIndex,
      publishedAt: new Date(announcement.publishedAt),
    }))
    .filter(({ publishedAt }) => isLive(publishedAt, now))
    .filter(({ publishedAt }) => predatesAnnouncement(signedUpAt, publishedAt))
    .sort(
      (a, b) => b.publishedAt.getTime() - a.publishedAt.getTime() || a.catalogIndex - b.catalogIndex
    )
    .slice(0, MAX_VISIBLE_ANNOUNCEMENTS)
    .map(({ announcement }) => announcement);
