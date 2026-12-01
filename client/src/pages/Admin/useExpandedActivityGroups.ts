import { useState } from 'react';

import { ActivityGroup, ActivityGroupAnchor, isAnchorInGroup } from './groupActivity';

const EVENTS_PER_REVEAL = 10;

interface ActivityGroupView extends ActivityGroupAnchor {
  isExpanded: boolean;
  visibleEventCount: number;
}

const findView = (views: ActivityGroupView[], group: ActivityGroup): ActivityGroupView => {
  const savedView = views.find(view => isAnchorInGroup(view, group));

  return {
    isExpanded: savedView?.isExpanded ?? false,
    visibleEventCount: savedView?.visibleEventCount ?? EVENTS_PER_REVEAL,
    userKey: group.userKey,
    occurredAt: group.latestAt,
  };
};

export const useExpandedActivityGroups = () => {
  const [views, setViews] = useState<ActivityGroupView[]>([]);

  const updateView = (
    group: ActivityGroup,
    change: (view: ActivityGroupView) => Partial<ActivityGroupView>,
  ) => {
    setViews(current => {
      const view = findView(current, group);
      const otherViews = current.filter(other => !isAnchorInGroup(other, group));

      return [...otherViews, { ...view, ...change(view) }];
    });
  };

  const getGroupView = (group: ActivityGroup) => findView(views, group);

  const toggleGroup = (group: ActivityGroup) =>
    updateView(group, view => ({ isExpanded: !view.isExpanded }));

  const showMoreEvents = (group: ActivityGroup) =>
    updateView(group, view => ({
      visibleEventCount: view.visibleEventCount + EVENTS_PER_REVEAL,
    }));

  return { getGroupView, toggleGroup, showMoreEvents };
};
