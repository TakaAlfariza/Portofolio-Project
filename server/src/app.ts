import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ServerConfig } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import type { PortfolioRepository } from './repositories/types.js';
import { createAdminRouter } from './routes/adminRoutes.js';
import { createPublicRouter } from './routes/publicRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '..');

export interface CreateAppOptions {
  config: ServerConfig;
  repository: PortfolioRepository;
  storageDir?: string;
}

export function createApp({ config, repository, storageDir }: CreateAppOptions): Express {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  const allowedOrigins = config.corsOrigin
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  if (process.env.VERCEL_URL) {
    allowedOrigins.push(`https://${process.env.VERCEL_URL}`);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    allowedOrigins.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }

  const allowAnyOrigin = allowedOrigins.length === 0 || allowedOrigins.includes('*');

  app.use(
    cors({
      origin: allowAnyOrigin ? true : allowedOrigins,
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  const resolvedStorageRoot =
    storageDir || path.join(serverRoot, 'storage', config.supabaseStorageBucket);
  app.use(
    `/storage/${config.supabaseStorageBucket}`,
    express.static(resolvedStorageRoot, {
      maxAge: '7d',
    })
  );

  app.use('/api/v1', createPublicRouter(repository, resolvedStorageRoot));
  app.use('/api/v1/admin', createAdminRouter(repository));

  app.use((_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  app.use(errorHandler);

  return app;
}
