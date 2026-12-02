import { Typography } from '@mui/material';

import { getBellBadgesStyle, getBellBadgeStyle } from '@/components/features/notifications/styles';
import Row from '@/components/shared/layout/containers/Row';

const MAX_BADGE_COUNT = 9;

interface BellBadgesProps {
  newFeatureCount: number;
  actionCount: number;
}

const formatCount = (count: number) => (count > MAX_BADGE_COUNT ? `${MAX_BADGE_COUNT}+` : count);

// New features come first, then the red count of things that need the user's action.
const BellBadges = ({ newFeatureCount, actionCount }: BellBadgesProps) => {
  if (newFeatureCount === 0 && actionCount === 0) {
    return null;
  }

  return (
    <Row aria-hidden sx={getBellBadgesStyle()}>
      {newFeatureCount > 0 && (
        <Typography component="span" sx={getBellBadgeStyle('primary')}>
          {formatCount(newFeatureCount)}
        </Typography>
      )}
      {actionCount > 0 && (
        <Typography component="span" sx={getBellBadgeStyle('error')}>
          {formatCount(actionCount)}
        </Typography>
      )}
    </Row>
  );
};

export default BellBadges;
