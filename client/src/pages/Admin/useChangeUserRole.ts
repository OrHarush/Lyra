import { UserRole } from '@lyra/shared';

import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useApiMutation } from '@/hooks/useApiMutation';

interface UseChangeUserRoleParams {
  userId: string;
  onSuccess: () => void;
  onError: () => void;
}

export const useChangeUserRole = ({ userId, onSuccess, onError }: UseChangeUserRoleParams) =>
  useApiMutation<unknown, { role: UserRole }>({
    method: 'patch',
    url: API_ROUTES.ADMIN_USER_ROLE(userId),
    queryKeysToInvalidate: [queryKeys.adminUsers()],
    options: {
      onSuccess: () => onSuccess(),
      onError: () => onError(),
    },
  });
