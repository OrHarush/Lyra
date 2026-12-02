import { ANNOUNCEMENT_IDS } from '@lyra/shared';
import { z } from 'zod';

export const ShareClickSchema = z.object({
  method: z.enum(['whatsapp', 'telegram', 'copy_link']).optional(),
});

export type ShareClickBody = z.infer<typeof ShareClickSchema>;

export const AnnouncementTourSchema = z.object({
  announcementId: z.enum(ANNOUNCEMENT_IDS),
  outcome: z.enum(['completed', 'skipped']),
});

export type AnnouncementTourBody = z.infer<typeof AnnouncementTourSchema>;

export type AnnouncementTourOutcome = AnnouncementTourBody['outcome'];
