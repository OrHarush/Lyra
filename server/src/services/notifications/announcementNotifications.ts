import { AppNotification } from '../../types/Notification';
import { findVisibleAnnouncements } from '../announcements/announcementService';

export const findAnnouncementNotifications = async (userId: string): Promise<AppNotification[]> => {
  const visible = await findVisibleAnnouncements(userId);

  return visible.map(({ announcement, isSeen }) => ({
    id: `announcement-${announcement.id}`,
    type: 'announcement',
    section: 'update',
    createdAt: new Date(announcement.publishedAt),
    data: { announcementId: announcement.id, isSeen },
  }));
};
