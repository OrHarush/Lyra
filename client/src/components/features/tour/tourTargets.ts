// Values of the data-tour attributes that feature tours point at.
export const TOUR_TARGETS = {
  fixedExpensesAdd: 'fixed-expenses-add',
  fixedExpensesGroups: 'fixed-expenses-groups',
  fixedExpensesUpcoming: 'fixed-expenses-upcoming',
  investmentsAdd: 'investments-add',
  investmentsOverview: 'investments-overview',
  investmentsPurchases: 'investments-purchases',
  connectorsHeader: 'connectors-header',
  connectorsConnect: 'connectors-connect',
} as const;

// The mobile bottom-nav "+" belongs to whichever page is open, so tours of a page can point at it.
export const PRIMARY_ACTION_TOUR_ID = 'primary-action';
