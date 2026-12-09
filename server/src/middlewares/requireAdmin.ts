import { USER_ROLES } from '@lyra/shared';
import { NextFunction, Request, Response } from 'express';

import { ApiError } from '../errors/ApiError';
import * as userRepository from '../repositories/userRepository';

// Reads the role from the DB instead of the JWT: tokens live 90 days, so a revoked admin
// would otherwise keep admin access until their token expires.
export const requireAdmin = async (req: Request, _res: Response, next: NextFunction) => {
  const role = await userRepository.findRoleById(req.userId);

  if (role !== USER_ROLES.ADMIN) {
    throw ApiError.forbidden('Forbidden: Admin access required');
  }

  next();
};
