import { Router } from 'express';

import { markAnnouncementSeen } from '../controllers/announcementController';

const router = Router();

router.post('/:id/seen', markAnnouncementSeen);

export default router;
