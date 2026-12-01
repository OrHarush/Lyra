import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Collapse, ListItem, ListItemButton } from '@mui/material';
import { useId } from 'react';

import ActivityGroupSummary from './ActivityGroupSummary';
import ActivityPreviewDots from './ActivityPreviewDots';
import ActivityTimeline from './ActivityTimeline';
import ActivityUserSummary from './ActivityUserSummary';
import { ActivityGroup } from './groupActivity';
import { getActivityRowStyle, getExpandIconStyle } from './styles';

interface ActivityGroupRowProps {
  group: ActivityGroup;
  isExpanded: boolean;
  visibleEventCount: number;
  onToggle: () => void;
  onShowMore: () => void;
}

const ActivityGroupRow = ({
  group,
  isExpanded,
  visibleEventCount,
  onToggle,
  onShowMore,
}: ActivityGroupRowProps) => {
  const timelineId = useId();

  return (
    <ListItem disablePadding sx={{ display: 'block' }}>
      <ListItemButton
        onClick={onToggle}
        aria-expanded={isExpanded}
        aria-controls={timelineId}
        sx={getActivityRowStyle()}
      >
        <ActivityUserSummary
          userName={group.userName}
          userAvatar={group.userAvatar}
          latestAt={group.latestAt}
        >
          <ActivityPreviewDots events={group.events} sx={{ display: { md: 'none' }, pt: 0.5 }} />
        </ActivityUserSummary>
        <ActivityGroupSummary events={group.events} />
        <ExpandMoreIcon fontSize="small" sx={getExpandIconStyle(isExpanded)} />
      </ListItemButton>

      <Collapse id={timelineId} in={isExpanded} timeout="auto" unmountOnExit>
        <ActivityTimeline
          events={group.events}
          latestAt={group.latestAt}
          visibleEventCount={visibleEventCount}
          onShowMore={onShowMore}
        />
      </Collapse>
    </ListItem>
  );
};

export default ActivityGroupRow;
