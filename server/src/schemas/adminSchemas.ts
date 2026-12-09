import { z } from 'zod';

export const ChangeUserRoleSchema = z.object({
  role: z.enum(['admin', 'user']),
});

export type ChangeUserRoleBody = z.infer<typeof ChangeUserRoleSchema>;
