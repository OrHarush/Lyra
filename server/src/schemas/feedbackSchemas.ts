import { z } from 'zod';

export const SubmitFeedbackSchema = z.object({
  message: z.string().trim().min(1, 'Feedback message is required').max(1000),
  type: z.enum(['feedback', 'bug', 'idea']).default('feedback'),
  variant: z.enum(['manual', 'popup']).default('manual'),
  metadata: z.object({
    route: z.string().trim().min(1, 'Feedback route is required').max(200),
  }),
});

export type SubmitFeedbackBody = z.infer<typeof SubmitFeedbackSchema>;
