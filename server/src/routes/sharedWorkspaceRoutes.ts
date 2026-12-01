import { CreateInvitationSchema, CreateWorkspaceSchema, UpdateWorkspaceSchema } from '@lyra/shared';
import { Router } from 'express';

import { exportLimiter, invitationLimiter } from '../config/rateLimiters';
import {
  createInvitation,
  createWorkspace,
  exportWorkspaceData,
  leaveWorkspace,
  listWorkspaces,
  removeMember,
  revokeInvitation,
  updateWorkspace,
} from '../controllers/sharedWorkspaceController';
import { validateBody } from '../middlewares/validate';

const router = Router();

router.get('/', listWorkspaces);
router.post('/', validateBody(CreateWorkspaceSchema), createWorkspace);
router.patch('/:id', validateBody(UpdateWorkspaceSchema), updateWorkspace);
router.post(
  '/:id/invitations',
  invitationLimiter,
  validateBody(CreateInvitationSchema),
  createInvitation
);
router.delete('/:id/invitations/:invId', revokeInvitation);
router.post('/:id/leave', leaveWorkspace);
router.delete('/:id/members/:userId', removeMember);
router.get('/:id/export', exportLimiter, exportWorkspaceData);

export default router;
