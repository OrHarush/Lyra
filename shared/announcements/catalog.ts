export const ANNOUNCEMENT_IDS = ['mcp-connectors', 'fixed-expenses', 'investments'] as const;

export type AnnouncementId = (typeof ANNOUNCEMENT_IDS)[number];

export type AnnouncementDestination =
  { kind: 'route'; path: string } | { kind: 'settings'; tab: 'connectedApps' };

export interface Announcement {
  id: AnnouncementId;
  publishedAt: string;
  destination: AnnouncementDestination;
}

export const ANNOUNCEMENT_LIFETIME_DAYS = 30;

// Caps what the first release shows, so existing users aren't handed every past feature at once.
export const MAX_VISIBLE_ANNOUNCEMENTS = 3;

// Added by hand: put the newest entry first. Entries sharing a publish date keep this order.
export const ANNOUNCEMENTS: readonly Announcement[] = [
  {
    id: 'mcp-connectors',
    publishedAt: '2026-12-02T00:00:00.000Z',
    destination: { kind: 'settings', tab: 'connectedApps' },
  },
  {
    id: 'fixed-expenses',
    publishedAt: '2026-12-02T00:00:00.000Z',
    destination: { kind: 'route', path: '/fixed-expenses' },
  },
  {
    id: 'investments',
    publishedAt: '2026-12-02T00:00:00.000Z',
    destination: { kind: 'route', path: '/investments' },
  },
];

export const isAnnouncementId = (value: string): value is AnnouncementId =>
  (ANNOUNCEMENT_IDS as readonly string[]).includes(value);

export const findAnnouncement = (id: AnnouncementId) =>
  ANNOUNCEMENTS.find((announcement) => announcement.id === id);
