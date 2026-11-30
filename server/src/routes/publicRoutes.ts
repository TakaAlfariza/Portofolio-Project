import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../middleware/errorHandler.js';
import type { PortfolioRepository } from '../repositories/types.js';

const contactSchema = z.object({
  sender_name: z.string().trim().min(1, 'Name is required').max(150),
  sender_email: z.string().trim().email('Valid email is required').max(150),
  message_body: z.string().trim().min(1, 'Message is required').max(5000),
});

export function createPublicRouter(repo: PortfolioRepository): Router {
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
