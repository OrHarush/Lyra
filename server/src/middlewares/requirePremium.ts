import { NextFunction, Request, Response } from 'express';

import { ApiError } from '../errors/ApiError';
import * as userRepository from '../repositories/userRepository';

// Reads the flag from the DB instead of the JWT so a revoked premium takes effect immediately.
export const requirePremium = async (req: Request, _res: Response, next: NextFunction) => {
  const isPremium = await userRepository.findIsPremiumById(req.userId);

  if (!isPremium) {
    throw ApiError.forbidden('Premium access required');
  }

  next();
};
