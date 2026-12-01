import {
  Box,
  CircularProgress,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Skeleton,
  Typography,
} from '@mui/material';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import ActivityGroupRow from './ActivityGroupRow';
import ActivitySingleRow from './ActivitySingleRow';
import { getActivityDividerStyle, getActivityRowStyle } from './styles';
import { useExpandedActivityGroups } from './useExpandedActivityGroups';
import { useRecentActivity } from './useRecentActivity';

const ActivityFeed = () => {
  const { t } = useTranslation('admin');
  const { groups, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } = useRecentActivity();
  const { getGroupView, toggleGroup, showMoreEvents } = useExpandedActivityGroups();
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = sentinelRef.current;

    if (!node || !hasNextPage || isFetchingNextPage) {
      return;
    }

    const observer = new IntersectionObserver(entries => {
      if (entries[0]?.isIntersecting) {
        fetchNextPage();
      }
    }, { rootMargin: '200px' });

    observer.observe(node);

    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading) {
    return (
      <List disablePadding>
        {Array.from({ length: 5 }).map((_, i) => (
          <ListItem key={i} sx={getActivityRowStyle()}>
            <ListItemAvatar sx={{ minWidth: 44 }}>
              <Skeleton variant="circular" width={32} height={32} />
            </ListItemAvatar>
            <ListItemText
              primary={<Skeleton variant="text" width={120} />}
              secondary={<Skeleton variant="text" width={80} />}
            />
            <Skeleton variant="rounded" width={64} height={24} />
          </ListItem>
        ))}
      </List>
    );
  }

  if (groups.length === 0) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="body2" color="text.secondary">
          {t('recent.empty')}
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <List disablePadding>
        {groups.map((group, index) => (
          <Box key={group.id}>
            {group.events.length > 1 ? (
              <ActivityGroupRow
                group={group}
                isExpanded={getGroupView(group).isExpanded}
                visibleEventCount={getGroupView(group).visibleEventCount}
                onToggle={() => toggleGroup(group)}
                onShowMore={() => showMoreEvents(group)}
              />
            ) : (
              <ActivitySingleRow group={group} />
            )}

            {index < groups.length - 1 && <Divider variant="inset" component="li" sx={getActivityDividerStyle()} />}
          </Box>
        ))}
      </List>

      {hasNextPage && (
        <Box
          ref={sentinelRef}
          sx={{ display: 'flex', justifyContent: 'center', py: 2, minHeight: 48 }}
        >
          {isFetchingNextPage && <CircularProgress size={20} />}
        </Box>
      )}
    </>
  );
};

export default ActivityFeed;
