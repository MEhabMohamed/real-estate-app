import crypto from 'crypto';
import { promisify } from 'util';

const scryptAsync = promisify(crypto.scrypt);
const PREFIX = 'scrypt$';

export async function hashSecret(plain: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = (await scryptAsync(plain, salt, 64)) as Buffer;
  return `${PREFIX}${salt}$${derived.toString('hex')}`;
}

export async function verifySecret(plain: string, stored: string): Promise<boolean> {
  if (!stored || !stored.startsWith(PREFIX)) return false;
  const parts = stored.split('$');
  if (parts.length !== 3) return false;
  const [, salt, hex] = parts;
  const derived = (await scryptAsync(plain, salt, 64)) as Buffer;
  const expected = Buffer.from(hex, 'hex');
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
}

