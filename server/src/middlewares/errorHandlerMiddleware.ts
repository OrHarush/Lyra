import { NextFunction, Request, Response } from 'express';

import { ApiError } from '../errors/ApiError';

const MONGO_DUPLICATE_KEY_CODE = 11000;

const isDuplicateKeyError = (err: unknown) =>
  typeof err === 'object' && err !== null && (err as { code?: unknown }).code === MONGO_DUPLICATE_KEY_CODE;

const toHttpError = (err: unknown) => {
  if (err instanceof ApiError) {
    return { statusCode: err.statusCode, message: err.message };
  }

  if (isDuplicateKeyError(err)) {
    return { statusCode: 409, message: 'Already exists' };
  }

  return { statusCode: 500, message: 'Internal server error' };
};

export const errorHandlerMiddleware = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  const isApiError = err instanceof ApiError;
  const { statusCode, message: responseMessage } = toHttpError(err);
  const requestId = req.id ?? 'unknown';

  const logEntry: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    level: 'error',
    requestId,
    userId: req.userId,
    method: req.method,
    path: req.originalUrl,
    statusCode,
    message: err instanceof Error ? err.message : String(err),
    isOperational: isApiError,
  };

  if (!isApiError || statusCode >= 500) {
    logEntry.stack = err instanceof Error ? err.stack : undefined;
  }

  console.error(JSON.stringify(logEntry));

  return res.status(statusCode).json({ success: false, error: responseMessage, requestId });
};
