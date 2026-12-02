import { AnnouncementId } from '@lyra/shared';
import { useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { ApiResponse } from '@/hooks/common/useFetch';
import { useApiMutation } from '@/hooks/useApiMutation';
import { NotificationDto } from '@/types/Notification';

const withAnnouncementSeen = (notifications: NotificationDto[], announcementId: AnnouncementId) =>
  notifications.map(notification =>
    notification.type === 'announcement' && notification.data.announcementId === announcementId
      ? { ...notification, data: { ...notification.data, isSeen: true } }
      : notification
  );

export const useMarkAnnouncementSeen = () => {
  const queryClient = useQueryClient();

  const showAsSeen = (announcementId: AnnouncementId) =>
    queryClient.setQueryData<ApiResponse<NotificationDto[]>>(queryKeys.notifications(), current =>
      current ? { ...current, data: withAnnouncementSeen(current.data, announcementId) } : current
    );

  const { mutate } = useApiMutation<unknown, AnnouncementId>({
    method: 'post',
    buildUrl: API_ROUTES.ANNOUNCEMENT_SEEN,
    options: {
      onMutate: showAsSeen,
      onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.notifications() }),
    },
  });

  return mutate;
};
