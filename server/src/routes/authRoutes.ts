import express from 'express';

import { acceptTerms, devLogin, googleLogin, me } from '../controllers/authController';
import { authMiddleware } from '../middlewares/authMiddleware';

const isDevAuthBypassEnabled = process.env.DEV_AUTH_BYPASS === 'true';

// Dev login issues a token with no credentials; crash on boot rather than ever serve it in production.
if (isDevAuthBypassEnabled && process.env.NODE_ENV === 'production') {
  throw new Error('DEV_AUTH_BYPASS must not be enabled when NODE_ENV is production');
}

const router = express.Router();
router.post('/google-login', googleLogin);

if (isDevAuthBypassEnabled) {
  router.post('/dev-login', devLogin);
}

router.get('/me', authMiddleware, me);
router.post('/accept-terms', authMiddleware, acceptTerms);

export default router;
