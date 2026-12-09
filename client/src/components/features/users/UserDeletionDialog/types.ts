export const DELETION_REASONS = [
  'too_complex',
  'missing_feature',
  'found_alternative',
  'not_useful',
  'privacy_concern',
  'just_testing',
  'other',
] as const;

export type DeletionReason = (typeof DELETION_REASONS)[number];

export const DELETION_SUB_REASONS: Record<DeletionReason, readonly string[]> = {
  too_complex: [
    'adding_transactions',
    'budgets',
    'goals',
    'initial_setup',
    'understanding_screens',
    'other',
  ],
  missing_feature: ['bank_sync', 'reports', 'investments', 'multiple_currencies', 'other'],
  found_alternative: ['bank_app', 'spreadsheet', 'other_budget_app', 'other'],
  not_useful: ['too_much_manual_work', 'no_need_for_budgeting', 'did_not_see_value', 'other'],
  privacy_concern: ['data_storage', 'who_sees_data', 'analytics_tracking', 'other'],
  just_testing: [],
  other: [],
};

export interface DeletionFeedbackPayload {
  reason: DeletionReason | null;
  subReasons: string[];
  comment: string | null;
  wantsReply: boolean;
  locale: 'he' | 'en';
}

export type DeletionStep = 'feedback' | 'followUp' | 'confirm' | 'deleting';
