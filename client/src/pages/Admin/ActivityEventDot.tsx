import { Box } from '@mui/material';

import { AnalyticsEventType } from '@/types/Admin';

import { EVENT_BADGE_COLOR } from './eventBadgeColor';
import { getEventDotStyle } from './styles';

interface ActivityEventDotProps {
  event: AnalyticsEventType;
}

const ActivityEventDot = ({ event }: ActivityEventDotProps) => (
  <Box component="span" sx={getEventDotStyle(EVENT_BADGE_COLOR[event])} />
);

export default ActivityEventDot;
