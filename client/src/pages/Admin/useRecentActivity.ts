import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';

import api from '@/api/axios';
import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { ApiResponse } from '@/hooks/common/useFetch';
import { RecentActivityPageDto } from '@/types/Admin';

import { groupActivity } from './groupActivity';

// Large enough that a burst usually arrives whole, so its grouped counts are complete.
const PAGE_SIZE = 100;

export const useRecentActivity = () => {
  const queryClient = useQueryClient();

  useEffect(
    () => () => {
      queryClient.removeQueries({ queryKey: queryKeys.adminRecentActivity() });
    },
    [queryClient],
  );

  const query = useInfiniteQuery<RecentActivityPageDto, Error>({
    queryKey: queryKeys.adminRecentActivity(),
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) => {
      const url = API_ROUTES.ADMIN_RECENT_ACTIVITY(pageParam as string | undefined, PAGE_SIZE);
      const { data: apiResponse } = await api.get<ApiResponse<RecentActivityPageDto>>(url);

      if (!apiResponse.success) {
        throw new Error(apiResponse.error || 'Request failed');
      }

      return apiResponse.data;
    },
    getNextPageParam: lastPage => lastPage.nextCursor ?? undefined,
  });

  const groups = useMemo(
    () => groupActivity(query.data?.pages.flatMap(page => page.items) ?? []),
    [query.data],
  );

  return {
    groups,
    isLoading: query.isLoading,
    isError: query.isError,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
  };
};
