import { queryKeys } from '@/constants/queryKeys';
import { API_ROUTES } from '@/constants/Routes';
import { useFetch } from '@/hooks/common/useFetch';
import { useAuth } from '@/providers/AuthProvider';
import { WorkspaceListItemDto } from '@/types/Workspace';

export const useIsSharedHousehold = () => {
  const { user } = useAuth();
  const { data } = useFetch<WorkspaceListItemDto[]>({
    url: API_ROUTES.WORKSPACES,
    queryKey: queryKeys.workspaces(),
  });

  const active = data?.find(item => item.workspace._id === user?.activeWorkspaceId);

  return active?.workspace.type === 'shared';
};
