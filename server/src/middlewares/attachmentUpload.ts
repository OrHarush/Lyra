import { ATTACHMENT_MAX_SIZE_BYTES } from '@lyra/shared';
import { NextFunction, Request, Response } from 'express';
import multer, { MulterError } from 'multer';

import { ApiError } from '../errors/ApiError';

// Multer flags a file that reaches fileSize as too large, so the cap is one byte above the
// allowed maximum; a file of exactly ATTACHMENT_MAX_SIZE_BYTES must still be accepted.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: ATTACHMENT_MAX_SIZE_BYTES + 1, files: 1 },
});

const translateUploadError = (err: unknown, _req: Request, _res: Response, next: NextFunction) => {
  if (err instanceof MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'File exceeds the 10MB size limit.'
        : `Upload error: ${err.message}`;

    return next(ApiError.badRequest(message));
  }

  if (err instanceof Error && err.message.toLowerCase().includes('boundary not found')) {
    return next(ApiError.badRequest('Malformed multipart request: boundary not found.'));
  }

  return next(err);
};

export const attachmentUpload = [upload.single('file'), translateUploadError];
