import type { Request, Response, NextFunction } from 'express';
import { verifyJwt, type JwtPayload } from '../../pkg/crypto/jwt';
import { env } from '../config/env';
import { AppError } from '../error/AppError';

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

function parseCookie(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

export function authenticate(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const bearer = header && header.startsWith('Bearer ') ? header.slice(7).trim() : null;
  const cookieToken = parseCookie(req.headers.cookie, 'aura_access_token');
  const token = bearer || cookieToken;
  if (!token) return next(new AppError('Authentication required', 401));
  const payload = verifyJwt(token, env.auth.jwtSecret);
  if (!payload) return next(new AppError('Invalid or expired session token', 401));
  req.user = payload;
  return next();
}

export function requireAdmin(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  if (!req.user) return next(new AppError('Authentication required', 401));
  if (req.user.role !== 'admin') return next(new AppError('Admin permission required', 403));
  return next();
}

