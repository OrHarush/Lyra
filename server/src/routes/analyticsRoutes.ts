import express from 'express';

import {
  trackAnnouncementTourController,
  trackCategoryTrendsViewController,
  trackPwaInstallController,
  trackShareClickController,
} from '../controllers/analyticsController';
import { validateBody } from '../middlewares/validate';
import { AnnouncementTourSchema, ShareClickSchema } from '../schemas/analyticsSchemas';

const router = express.Router();

router.post('/share-click', validateBody(ShareClickSchema), trackShareClickController);
router.post('/pwa-install', trackPwaInstallController);
router.post('/category-trends-view', trackCategoryTrendsViewController);
router.post(
  '/announcement-tour',
  validateBody(AnnouncementTourSchema),
  trackAnnouncementTourController
);

export default router;
