import type { Request, Response, NextFunction } from 'express';
import { AppError } from './AppError';

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction) {
  const appErr = err instanceof AppError ? err : new AppError(err.message || 'Server error', 500, false);
  console.error(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'ERROR',
    message: appErr.message,
    statusCode: appErr.statusCode,
    path: req.originalUrl,
    method: req.method,
  }));
  if (appErr.isOperational) {
    return res.status(appErr.statusCode).json({ error: appErr.message });
  }
  return res.status(500).json({ error: 'Something went wrong' });
}

