import { AnnouncementId } from '@lyra/shared';

import api from '@/api/axios';
import { API_ROUTES } from '@/constants/Routes';
import { useAuth } from '@/providers/AuthProvider';

export type TourOutcome = 'completed' | 'skipped';

export const useAnnouncementTourTracking = () => {
  const { user } = useAuth();
  const hasConsent = user?.analyticsConsent === 'accepted';

  return (announcementId: AnnouncementId, outcome: TourOutcome) => {
    if (!hasConsent) {
      return;
    }

    void api
      .post(API_ROUTES.ANALYTICS_ANNOUNCEMENT_TOUR, { announcementId, outcome })
      .catch(() => {});
  };
};
