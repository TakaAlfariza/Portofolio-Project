import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../middleware/errorHandler.js';
import type { PortfolioRepository } from '../repositories/types.js';
import { HttpError } from '../utils/mediaProcessor.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..', '..', '..');

const contactSchema = z.object({
  sender_name: z.string().trim().min(1, 'Name is required').max(150),
  sender_email: z.string().trim().email('Valid email is required').max(150),
  message_body: z.string().trim().min(1, 'Message is required').max(5000),
});

export function createPublicRouter(repo: PortfolioRepository, storageRoot?: string): Router {
  const router = Router();

  router.get(
    '/health',
    asyncHandler(async (_req, res) => {
      res.json({
        status: 'ok',
        driver: repo.getDriverName(),
        timestamp: new Date().toISOString(),
      });
    })
  );

  // GET /api/v1/portfolio
  router.get(
    '/portfolio',
    asyncHandler(async (_req, res) => {
      const payload = await repo.getPublicPortfolio();
      res.json(payload);
    })
  );

  // GET /api/v1/cv/download - Streams uploaded CV preserving exact original filename
  router.get(
    '/cv/download',
    asyncHandler(async (_req, res) => {
      const { profile } = await repo.getPublicPortfolio();
      const cvPath = profile.cv_file_path;
      const cvName = profile.cv_file_name?.trim() || 'Guruh-Fillah-Alfariza-CV.pdf';

      if (!cvPath) {
        throw new HttpError(404, 'CV file is not configured.');
      }

      let pdfBuffer: Buffer | null = null;

      if (cvPath.startsWith('http://') || cvPath.startsWith('https://')) {
        const remoteRes = await fetch(cvPath);
        if (!remoteRes.ok) {
          throw new HttpError(404, 'Uploaded CV file could not be retrieved from storage.');
        }
        pdfBuffer = Buffer.from(await remoteRes.arrayBuffer());
      } else if (cvPath.startsWith('/storage/') && storageRoot) {
        const parts = cvPath.replace(/^\/storage\/[^/]+\//, '');
        const resolved = path.resolve(storageRoot, parts);
        if (resolved.startsWith(path.resolve(storageRoot) + path.sep)) {
          pdfBuffer = await fs.readFile(resolved).catch(() => null);
        }
      } else if (cvPath.startsWith('/assets/')) {
        const publicAssetPath = path.resolve(projectRoot, 'public', cvPath.slice(1));
        if (publicAssetPath.startsWith(path.resolve(projectRoot, 'public') + path.sep)) {
          pdfBuffer = await fs.readFile(publicAssetPath).catch(() => null);
        }
      }

      if (!pdfBuffer) {
        throw new HttpError(404, 'CV file not found.');
      }

      const asciiFallback = cvName.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '_');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(cvName)}`
      );
      res.setHeader('Cache-Control', 'no-cache');
      res.send(pdfBuffer);
    })
  );

  // POST /api/v1/contact
  router.post(
    '/contact',
    asyncHandler(async (req, res) => {
      const parsed = contactSchema.parse(req.body);
      const saved = await repo.createContactMessage(parsed);
      res.status(201).json({
        message: 'Contact message submitted successfully.',
        data: saved,
      });
    })
  );

  return router;
}
