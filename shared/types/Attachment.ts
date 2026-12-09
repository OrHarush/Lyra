export const ATTACHMENT_MAX_PER_TRANSACTION = 5;
export const ATTACHMENT_MAX_SIZE_BYTES = 10 * 1024 * 1024;

export const ATTACHMENT_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export type AttachmentMimeType = (typeof ATTACHMENT_MIME_TYPES)[number];

export interface AttachmentDto {
  fileId: string;
  name: string;
  mime: AttachmentMimeType;
  size: number;
  uploadedAt: string;
}
