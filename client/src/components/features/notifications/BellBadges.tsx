import { Typography } from '@mui/material';

import { getBellBadgesStyle, getBellBadgeStyle } from '@/components/features/notifications/styles';
import Row from '@/components/shared/layout/containers/Row';

const MAX_BADGE_COUNT = 9;

interface BellBadgesProps {
  newFeatureCount: number;
  actionCount: number;
}

const formatCount = (count: number) => (count > MAX_BADGE_COUNT ? `${MAX_BADGE_COUNT}+` : count);

// New features sit on top; the red action badge peeks out from behind without its number.
const BellBadges = ({ newFeatureCount, actionCount }: BellBadgesProps) => {
  if (newFeatureCount === 0 && actionCount === 0) {
    return null;
  }

  const isStacked = newFeatureCount > 0 && actionCount > 0;

  return (
    <Row aria-hidden sx={getBellBadgesStyle()}>
      {newFeatureCount > 0 && (
        <Typography component="span" sx={getBellBadgeStyle('primary', false)}>
          {formatCount(newFeatureCount)}
        </Typography>
      )}
      {actionCount > 0 && (
        <Typography component="span" sx={getBellBadgeStyle('error', isStacked)}>
          {!isStacked && formatCount(actionCount)}
        </Typography>
      )}
    </Row>
  );
};

export default BellBadges;
