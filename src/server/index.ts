import 'dotenv/config';
import apm from 'elastic-apm-node';

if (process.env.ELASTIC_APM_SERVICE_NAME && process.env.ELASTIC_APM_SERVER_URL) {
  apm.start({
    serviceName: process.env.ELASTIC_APM_SERVICE_NAME,
    apiKey: process.env.ELASTIC_APM_API_KEY,
    serverUrl: process.env.ELASTIC_APM_SERVER_URL,
    environment: process.env.ELASTIC_APM_ENVIRONMENT || 'production',
  });
}

import express from 'express';
import cors from 'cors';
import path from 'path';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'healthy',
    mode: 'session-store',
    timestamp: new Date().toISOString()
  });
});

// Serve static frontend files in production
const distPath = path.join(process.cwd(), 'dist');
app.use(express.static(distPath));

// Client-side SPA catch-all
app.get(/^\/(?!api).*/, (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} (Session Store Mode)`);
});
