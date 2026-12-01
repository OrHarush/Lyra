import { ListItem } from '@mui/material';
import { useTranslation } from 'react-i18next';

import ActivityEventChip from './ActivityEventChip';
import ActivityUserSummary from './ActivityUserSummary';
import { ActivityGroup } from './groupActivity';
import { getActivityRowStyle } from './styles';

interface ActivitySingleRowProps {
  group: ActivityGroup;
}

const ActivitySingleRow = ({ group }: ActivitySingleRowProps) => {
  const { t } = useTranslation('admin');
  const { event } = group.events[0];

  return (
    <ListItem sx={getActivityRowStyle()}>
      <ActivityUserSummary
        userName={group.userName}
        userAvatar={group.userAvatar}
        latestAt={group.latestAt}
      />
      <ActivityEventChip event={event} label={t(`recent.event.${event}`)} />
    </ListItem>
  );
};

export default ActivitySingleRow;
