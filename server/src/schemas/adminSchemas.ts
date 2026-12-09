import { z } from 'zod';

export const ChangeUserRoleSchema = z.object({
  role: z.enum(['admin', 'user']),
});

export type ChangeUserRoleBody = z.infer<typeof ChangeUserRoleSchema>;

export const ChangeUserPremiumSchema = z.object({
  isPremium: z.boolean(),
});

export type ChangeUserPremiumBody = z.infer<typeof ChangeUserPremiumSchema>;
