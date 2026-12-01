import { Chip } from '@mui/material';

import { AnalyticsEventType } from '@/types/Admin';

import { EVENT_BADGE_COLOR } from './eventBadgeColor';

interface ActivityEventChipProps {
  event: AnalyticsEventType;
  label: string;
}

const ActivityEventChip = ({ event, label }: ActivityEventChipProps) => (
  <Chip
    label={label}
    size="small"
    color={EVENT_BADGE_COLOR[event]}
    variant="outlined"
    sx={{ fontSize: 11, height: 24, fontWeight: 500 }}
  />
);

export default ActivityEventChip;
