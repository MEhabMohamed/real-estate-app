import crypto from 'crypto';
import 'dotenv/config';

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

function resolveJwtSecret(): string {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16) {
    return process.env.JWT_SECRET.trim();
  }
  if (isProd) {
    throw new Error('FATAL: JWT_SECRET must be set (min 16 chars) in production.');
  }
  console.warn('[CONFIG] JWT_SECRET not set; using ephemeral dev secret.');
  return crypto.randomBytes(32).toString('hex');
}

function parseOrigins(raw?: string): string[] {
  if (!raw) return ['http://localhost:5173', 'http://localhost:5000'];
  return raw.split(',').map((o) => o.trim()).filter(Boolean);
}

export const env = {
  nodeEnv,
  isProd,
  port: parseInt(process.env.PORT || '5000', 10),
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'real_estate_db',
  },
  auth: {
    jwtSecret: resolveJwtSecret(),
    jwtTtlSeconds: parseInt(process.env.JWT_TTL_SECONDS || '86400', 10),
    adminPasscode: process.env.ADMIN_PASSCODE || '',
  },
  cors: {
    origins: parseOrigins(process.env.CORS_ORIGINS),
  },
  apm: {
    serviceName: process.env.ELASTIC_APM_SERVICE_NAME || '',
    apiKey: process.env.ELASTIC_APM_API_KEY || '',
    serverUrl: process.env.ELASTIC_APM_SERVER_URL || '',
    environment: process.env.ELASTIC_APM_ENVIRONMENT || nodeEnv,
  },
};
