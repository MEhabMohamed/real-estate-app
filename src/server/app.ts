import express from 'express';
import cors from 'cors';
import path from 'path';
import { env } from './lib/config/env';
import { securityHeaders, correlationId, createRateLimiter } from './lib/middleware/security';
import { errorHandler } from './lib/error/errorHandler';
import { routes } from './routes';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(securityHeaders);
  app.use(cors({ origin: env.cors.origins, credentials: true }));
  app.use(express.json({ limit: '5mb' }));
  app.use(correlationId);

  app.use('/api', createRateLimiter(60_000, 120), routes);

  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));

  app.get(/^\/(?!api).*/, (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });

  app.use(errorHandler);
  return app;
}

