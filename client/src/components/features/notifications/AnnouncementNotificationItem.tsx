import { useTranslation } from 'react-i18next';

import AnnouncementIcon from '@/components/features/notifications/AnnouncementIcon';
import NotificationRow from '@/components/features/notifications/NotificationRow';
import { useFeatureTour } from '@/components/features/tour/FeatureTourProvider';
import { useMarkAnnouncementSeen } from '@/hooks/entities/useMarkAnnouncementSeen';
import { NotificationItemProps } from '@/types/Notification';

const AnnouncementNotificationItem = ({
  notification,
  closePanel,
}: NotificationItemProps<'announcement'>) => {
  const { t } = useTranslation('announcements');
  const markAnnouncementSeen = useMarkAnnouncementSeen();
  const { startAnnouncement } = useFeatureTour();
  const { announcementId } = notification.data;

  const openAnnouncement = () => {
    closePanel();
    markAnnouncementSeen(announcementId);
    startAnnouncement(announcementId);
  };

  return (
    <NotificationRow
      icon={<AnnouncementIcon announcementId={announcementId} />}
      title={t(`${announcementId}.title`)}
      detail={t(`${announcementId}.why`)}
      onOpen={openAnnouncement}
    />
  );
};

export default AnnouncementNotificationItem;
