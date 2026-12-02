import { NotificationDto } from '@/types/Notification';

export const countUnseenAnnouncements = (updates: NotificationDto[]) =>
  updates.filter(notification => notification.type === 'announcement' && !notification.data.isSeen)
    .length;
