import { AnnouncementId } from '@lyra/shared';

import { PRIMARY_ACTION_TOUR_ID, TOUR_TARGETS } from '@/components/features/tour/tourTargets';

export interface TourStep {
  // Tried in order; the first one visible on screen is used, so one step fits desktop and mobile.
  targets: string[];
  contentKey: string;
}

export interface FeatureTour {
  highlight: string[];
  // Empty means "no tour": the announcement only brings the user to the feature and highlights it.
  steps: TourStep[];
}

const FIXED_EXPENSES_ADD = [TOUR_TARGETS.fixedExpensesAdd, PRIMARY_ACTION_TOUR_ID];
const INVESTMENTS_ADD = [TOUR_TARGETS.investmentsAdd, PRIMARY_ACTION_TOUR_ID];

export const FEATURE_TOURS: Record<AnnouncementId, FeatureTour> = {
  'fixed-expenses': {
    highlight: FIXED_EXPENSES_ADD,
    steps: [
      { targets: FIXED_EXPENSES_ADD, contentKey: 'add' },
      { targets: [TOUR_TARGETS.fixedExpensesGroups], contentKey: 'groups' },
      { targets: [TOUR_TARGETS.fixedExpensesUpcoming], contentKey: 'upcoming' },
    ],
  },
  investments: {
    highlight: INVESTMENTS_ADD,
    steps: [
      { targets: INVESTMENTS_ADD, contentKey: 'add' },
      { targets: [TOUR_TARGETS.investmentsOverview], contentKey: 'overview' },
      { targets: [TOUR_TARGETS.investmentsPurchases], contentKey: 'purchases' },
    ],
  },
  'mcp-connectors': {
    highlight: [TOUR_TARGETS.connectorsConnect],
    steps: [
      { targets: [TOUR_TARGETS.connectorsHeader], contentKey: 'intro' },
      { targets: [TOUR_TARGETS.connectorsConnect], contentKey: 'connect' },
    ],
  },
};
