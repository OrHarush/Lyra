import { Request, Response } from 'express';
import { pipeline } from 'stream';

import { ApiError } from '../errors/ApiError';
import { ApiResponse } from '../http/ApiResponse';
import { asyncHandler } from '../middlewares/asyncHandler';
import * as attachmentService from '../services/attachmentService';

export const uploadAttachment = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw ApiError.badRequest('No file uploaded. Send a multipart/form-data request with a "file" field.');
  }

  const attachment = await attachmentService.uploadAttachment({
    transactionId: req.params.id as string,
    workspaceId: req.workspaceId,
    userId: req.userId,
    buffer: req.file.buffer,
    // Sent as a text field because multer decodes file names as latin1 and garbles Hebrew.
    name: typeof req.body?.name === 'string' ? req.body.name : req.file.originalname,
  });

  return ApiResponse.created(res, attachment);
});

export const downloadAttachment = asyncHandler(async (req: Request, res: Response) => {
  const { attachment, stream } = await attachmentService.openAttachment(
    req.params.id as string,
    req.params.fileId as string,
    req.workspaceId
  );

  res.setHeader('Content-Type', attachment.mime);
  res.setHeader('Content-Length', attachment.size);
  res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(attachment.name)}`);
  res.setHeader('Cache-Control', 'private, max-age=0, must-revalidate');

  pipeline(stream, res, err => {
    if (err) {
      console.error('Attachment stream failed:', err);
    }
  });
});

export const deleteAttachment = asyncHandler(async (req: Request, res: Response) => {
  await attachmentService.removeAttachment(
    req.params.id as string,
    req.params.fileId as string,
    req.workspaceId
  );

  return ApiResponse.deleted(res, 'Attachment deleted successfully');
});
