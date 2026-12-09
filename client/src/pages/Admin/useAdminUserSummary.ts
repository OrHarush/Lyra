import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { AdminUserSummaryDto } from '@/types/Admin';

export const useAdminUserSummary = (userId: string | undefined) =>
  useFetch<AdminUserSummaryDto>({
    url: API_ROUTES.ADMIN_USER_SUMMARY(userId ?? ''),
    queryKey: queryKeys.adminUserSummary(userId ?? ''),
    enabled: Boolean(userId),
  });
