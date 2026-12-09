import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useApiMutation } from '@/hooks/useApiMutation';

interface UseChangeUserPremiumParams {
  userId: string;
  onError: () => void;
}

export const useChangeUserPremium = ({ userId, onError }: UseChangeUserPremiumParams) =>
  useApiMutation<unknown, { isPremium: boolean }>({
    method: 'patch',
    url: API_ROUTES.ADMIN_USER_PREMIUM(userId),
    queryKeysToInvalidate: [queryKeys.adminUsers()],
    options: { onError: () => onError() },
  });
