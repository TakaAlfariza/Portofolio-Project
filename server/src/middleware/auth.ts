import type { NextFunction, Request, Response } from 'express';
import type { PortfolioRepository } from '../repositories/types.js';
import type { AdminUser } from '../types/portfolio.js';
import { HttpError } from '../utils/mediaProcessor.js';

export interface AuthenticatedRequest extends Request {
  adminUser?: AdminUser;
}

export function createRequireAdminAuth(repo: PortfolioRepository) {
  return async (
    req: AuthenticatedRequest,
    _res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new HttpError(401, 'Unauthorized: missing Bearer JWT token.');
      }

      const token = authHeader.slice('Bearer '.length).trim();
      if (!token) {
        throw new HttpError(401, 'Unauthorized: empty Bearer JWT token.');
      }

      req.adminUser = await repo.verifyAdminToken(token);
      next();
    } catch (err) {
      next(err);
    }
  };
}
