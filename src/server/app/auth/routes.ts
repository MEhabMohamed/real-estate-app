import { Router } from 'express';
import { db } from '../../lib/knex/knex';
import { hashSecret, verifySecret } from '../../pkg/crypto/password';
import { signJwt } from '../../pkg/crypto/jwt';
import { env } from '../../lib/config/env';
import { AppError } from '../../lib/error/AppError';
import { authenticate, requireAdmin, type AuthenticatedRequest } from '../../lib/auth/guard';
import { createRateLimiter } from '../../lib/middleware/security';

export const authRouter = Router();
const authLimiter = createRateLimiter(15 * 60_000, 15);

authRouter.post('/login', authLimiter, async (req, res, next) => {
  try {
    const { email, passcode, password } = req.body as { email?: string; passcode?: string; password?: string };
    const secretInput = password || passcode;
    if (!secretInput) throw new AppError('Passcode or password is required', 400);

    const user = email
      ? await db('users').whereRaw('LOWER(email) = LOWER(?)', [email.trim()]).first()
      : await db('users').where({ role: 'admin' }).orderBy('id', 'asc').first();

    if (!user) throw new AppError('Invalid credentials (run seed:users to initialize accounts)', 401);

    const valid = await verifySecret(secretInput, user.password_hash);
    if (!valid) throw new AppError('Invalid credentials', 401);

    const token = signJwt({ sub: String(user.id), role: user.role }, env.auth.jwtSecret, env.auth.jwtTtlSeconds);
    const cookieParts = [
      `aura_access_token=${encodeURIComponent(token)}`,
      'HttpOnly',
      'Path=/',
      'SameSite=Lax',
      `Max-Age=${env.auth.jwtTtlSeconds}`,
    ];
    if (env.isProd) cookieParts.push('Secure');
    res.setHeader('Set-Cookie', cookieParts.join('; '));
    res.json({ authenticated: true, token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/verify', authenticate, requireAdmin, (req: AuthenticatedRequest, res) => {
  res.json({ authenticated: true, role: req.user?.role });
});

authRouter.post('/change-passcode', authenticate, requireAdmin, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { currentPasscode, newPasscode } = req.body as { currentPasscode?: string; newPasscode?: string };
    if (!currentPasscode || !newPasscode || newPasscode.trim().length < 6) {
      throw new AppError('Current passcode and new passcode (min 6 chars) are required', 400);
    }
    const admin = await db('users').where({ id: Number(req.user?.sub) }).first();
    if (!admin || !(await verifySecret(currentPasscode, admin.password_hash))) {
      throw new AppError('Current passcode is incorrect', 400);
    }
    const newHash = await hashSecret(newPasscode.trim());
    await db('users').where({ id: admin.id }).update({ password_hash: newHash });
    res.json({ success: true, message: 'Admin passcode updated successfully' });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', (_req, res) => {
  res.setHeader('Set-Cookie', 'aura_access_token=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0');
  res.json({ success: true });
});
