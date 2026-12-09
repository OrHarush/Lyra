import { z } from 'zod';

import { DELETION_REASONS } from '../models/DeletionFeedback';

const VALID_CURRENCIES = ['ILS', 'USD', 'EUR', 'GBP', 'JPY'] as const;

export const UpdatePreferencesSchema = z.object({
  displayCurrency: z.enum(VALID_CURRENCIES),
});

export type UpdatePreferencesBody = z.infer<typeof UpdatePreferencesSchema>;

export const CompleteOnboardingSchema = z.object({
  hasCompletedOnboarding: z.literal(true),
  billingDay: z.number().int().min(1).max(28).optional(),
});

export type CompleteOnboardingBody = z.infer<typeof CompleteOnboardingSchema>;

export const UpdateAnalyticsConsentSchema = z.object({
  analyticsConsent: z.enum(['accepted', 'rejected']),
});

export type UpdateAnalyticsConsentBody = z.infer<typeof UpdateAnalyticsConsentSchema>;

export const SetActiveWorkspaceSchema = z.object({
  workspaceId: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid workspace ID'),
});

export type SetActiveWorkspaceBody = z.infer<typeof SetActiveWorkspaceSchema>;

export const DeleteUserSchema = z.object({
  feedback: z
    .object({
      reason: z.enum(DELETION_REASONS).nullable().optional(),
      subReasons: z
        .array(z.string().regex(/^[a-z_]{1,40}$/))
        .max(8)
        .optional(),
      comment: z.string().max(500).trim().nullable().optional(),
      wantsReply: z.boolean().optional(),
      locale: z.enum(['he', 'en']),
    })
    .optional(),
});

export type DeleteUserBody = z.infer<typeof DeleteUserSchema>;
