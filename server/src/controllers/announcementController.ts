import { Request, Response } from 'express';

import { ApiResponse } from '../http/ApiResponse';
import { asyncHandler } from '../middlewares/asyncHandler';
import * as announcementService from '../services/announcements/announcementService';

export const markAnnouncementSeen = asyncHandler(async (req: Request, res: Response) => {
  await announcementService.markAnnouncementSeen(req.userId, req.params.id as string);

  return ApiResponse.ok(res, { seen: true });
});
