import { Router } from 'express';

import { chatLimiter } from '../config/rateLimiters';
import { sendMessage } from '../controllers/chatController';
import { requireAdmin } from '../middlewares/requireAdmin';

const router = Router();

router.post('/', requireAdmin, chatLimiter, sendMessage);

export default router;
