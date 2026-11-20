import { Router } from 'express';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json({
    status: 'healthy',
    mode: 'session-store',
    timestamp: new Date().toISOString(),
  });
});

