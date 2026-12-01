import express from 'express';

import { feedbackLimiter } from '../config/rateLimiters';
import {
  getFeedbackSurveyEligibility,
  markFeedbackSurveySeen,
  submitFeedback,
} from '../controllers/feedbackController';
import { validateBody } from '../middlewares/validate';
import { SubmitFeedbackSchema } from '../schemas/feedbackSchemas';

const router = express.Router();

router.get('/survey-eligibility', getFeedbackSurveyEligibility);
router.patch('/survey-seen', markFeedbackSurveySeen);
router.post('/', feedbackLimiter, validateBody(SubmitFeedbackSchema), submitFeedback);

export default router;
