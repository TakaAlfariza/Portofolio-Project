import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { createRequireAdminAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { uploadSingleFile } from '../middleware/upload.js';
import type { PortfolioRepository } from '../repositories/types.js';
import {
  HttpError,
  processImageToWebp,
  validatePdfBuffer,
} from '../utils/mediaProcessor.js';

const ACCENT_COLORS = ['emerald', 'sky', 'indigo', 'amber', 'violet', 'cyan'] as const;

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

const profileUpdateSchema = z
  .object({
    full_name: z.string().trim().min(1).max(150).optional(),
    hero_brand_name: z.string().trim().min(1).max(50).optional(),
    role_badge_options: z.array(z.string().trim().min(1).max(60)).optional(),
    active_role_badges: z.array(z.string().trim().min(1).max(60)).optional(),
    marquee_roles: z.array(z.string().trim().min(1)).min(1).optional(),
    about_bio_id: z.string().trim().min(1).optional(),
    about_bio_en: z.string().trim().min(1).optional(),
    is_available_for_work: z.boolean().optional(),
    available_label_id: z.string().trim().min(1).max(100).optional(),
    available_label_en: z.string().trim().min(1).max(100).optional(),
    email: z.string().trim().email().max(150).optional(),
    github_url: z.string().trim().max(255).optional(),
    linkedin_url: z.string().trim().max(255).optional(),
    instagram_url: z.string().trim().max(255).optional(),
  })
  .strict();

const roleHighlightSchema = z.object({
  role_title: z.string().trim().min(1).max(100),
  icon_name: z.string().trim().min(1).max(50).default('code-2'),
  tech_tags: z.array(z.string().trim().min(1)).default([]),
  display_order: z.coerce.number().int().min(0).default(0),
});

const skillCategorySchema = z.object({
  category_name_id: z.string().trim().min(1).max(100),
  category_name_en: z.string().trim().min(1).max(100),
  icon_name: z.string().trim().min(1).max(50).default('layers'),
  accent_color: z.enum(ACCENT_COLORS).default('emerald'),
  display_order: z.coerce.number().int().min(0).default(0),
  skillNames: z.array(z.string().trim().min(1).max(100)).default([]),
});

const experienceSchema = z.object({
  position_title: z.string().trim().min(1).max(150),
  company_name: z.string().trim().min(1).max(150),
  period_label_id: z.string().trim().min(1).max(100),
  period_label_en: z.string().trim().min(1).max(100),
  description_id: z.string().trim().min(1),
  description_en: z.string().trim().min(1),
  display_order: z.coerce.number().int().min(0).default(0),
});

const mediaTargetSchema = z.enum(['casual_photo', 'formal_photo', 'cv_pdf']);

const messagePatchSchema = z.object({
  is_read: z.boolean().default(true),
});

function parseStringArrayField(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item).trim()).filter(Boolean);
        }
      } catch {
        // Fallback to comma split
      }
    }
    return trimmed
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function parseBooleanField(raw: unknown, defaultVal = true): boolean {
  if (typeof raw === 'boolean') return raw;
  if (typeof raw === 'string') {
    if (raw.toLowerCase() === 'true') return true;
    if (raw.toLowerCase() === 'false') return false;
  }
  return defaultVal;
}

export function createAdminRouter(repo: PortfolioRepository): Router {
  const router = Router();
  const requireAuth = createRequireAdminAuth(repo);

  // Public auth login route
  router.post(
    '/auth/login',
    asyncHandler(async (req, res) => {
      const { email, password } = loginSchema.parse(req.body);
      const result = await repo.authenticateAdmin(email, password);
      res.json(result);
    })
  );

  // All subsequent routes require valid Admin JWT
  router.use(requireAuth);

  router.get(
    '/auth/me',
    asyncHandler(async (req: AuthenticatedRequest, res) => {
      res.json({ user: req.adminUser });
    })
  );

  router.get(
    '/portfolio',
    asyncHandler(async (_req, res) => {
      const payload = await repo.getAdminPortfolio();
      res.json(payload);
    })
  );

  // PUT /api/v1/admin/profile
  router.put(
    '/profile',
    asyncHandler(async (req, res) => {
      const patch = profileUpdateSchema.parse(req.body);
      const updated = await repo.updateProfile(patch);
      res.json({ profile: updated });
    })
  );

  // POST /api/v1/admin/upload/media
  router.post(
    '/upload/media',
    uploadSingleFile.single('file'),
    asyncHandler(async (req, res) => {
      const file = req.file;
      if (!file) {
        throw new HttpError(400, 'File is required under form field "file".');
      }

      const target = mediaTargetSchema.parse(req.body?.target);
      const currentPortfolio = await repo.getAdminPortfolio();
      const currentProfile = currentPortfolio.profile;

      if (target === 'cv_pdf') {
        const validatedPdf = validatePdfBuffer(file.buffer, file.mimetype, file.originalname);
        const filename = `cv-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.pdf`;
        const uploadedUrl = await repo.uploadStorageFile(
          'documents',
          filename,
          validatedPdf.buffer,
          validatedPdf.contentType
        );
        await repo.deleteStorageFileIfManaged(currentProfile.cv_file_path);

        const updated = await repo.updateProfile({
          cv_file_path: uploadedUrl,
          cv_file_name: file.originalname || 'Guruh-Fillah-Alfariza-CV.pdf',
        });

        res.json({
          target,
          url: uploadedUrl,
          profile: updated,
        });
        return;
      }

      const processed = await processImageToWebp(file.buffer, file.mimetype, 1200);
      const filename = `${target}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.webp`;
      const uploadedUrl = await repo.uploadStorageFile(
        'profiles',
        filename,
        processed.buffer,
        processed.contentType
      );

      const previousPath =
        target === 'casual_photo'
          ? currentProfile.casual_photo_path
          : currentProfile.formal_photo_path;
      await repo.deleteStorageFileIfManaged(previousPath);

      const updated = await repo.updateProfile(
        target === 'casual_photo'
          ? { casual_photo_path: uploadedUrl }
          : { formal_photo_path: uploadedUrl }
      );

      res.json({
        target,
        url: uploadedUrl,
        dimensions: { width: processed.width, height: processed.height },
        profile: updated,
      });
    })
  );

  // Role Highlights CRUD
  router.post(
    '/role-highlights',
    asyncHandler(async (req, res) => {
      const parsed = roleHighlightSchema.parse(req.body);
      const created = await repo.createRoleHighlight(parsed);
      res.status(201).json({ roleHighlight: created });
    })
  );

  router.put(
    '/role-highlights/:id',
    asyncHandler(async (req, res) => {
      const parsed = roleHighlightSchema.partial().parse(req.body);
      const updated = await repo.updateRoleHighlight(req.params.id, parsed);
      res.json({ roleHighlight: updated });
    })
  );

  router.delete(
    '/role-highlights/:id',
    asyncHandler(async (req, res) => {
      await repo.deleteRoleHighlight(req.params.id);
      res.json({ deleted: true, id: req.params.id });
    })
  );

  // Skills CRUD
  router.post(
    '/skills',
    asyncHandler(async (req, res) => {
      const parsed = skillCategorySchema.parse(req.body);
      const created = await repo.createSkillCategory(parsed);
      res.status(201).json({ category: created });
    })
  );

  router.put(
    '/skills/:id',
    asyncHandler(async (req, res) => {
      const parsed = skillCategorySchema.partial().parse(req.body);
      const updated = await repo.updateSkillCategory(req.params.id, parsed);
      res.json({ category: updated });
    })
  );

  router.delete(
    '/skills/:id',
    asyncHandler(async (req, res) => {
      await repo.deleteSkillCategory(req.params.id);
      res.json({ deleted: true, id: req.params.id });
    })
  );

  // Work Experiences CRUD
  router.post(
    '/experiences',
    asyncHandler(async (req, res) => {
      const parsed = experienceSchema.parse(req.body);
      const created = await repo.createExperience(parsed);
      res.status(201).json({ experience: created });
    })
  );

  router.put(
    '/experiences/:id',
    asyncHandler(async (req, res) => {
      const parsed = experienceSchema.partial().parse(req.body);
      const updated = await repo.updateExperience(req.params.id, parsed);
      res.json({ experience: updated });
    })
  );

  router.delete(
    '/experiences/:id',
    asyncHandler(async (req, res) => {
      await repo.deleteExperience(req.params.id);
      res.json({ deleted: true, id: req.params.id });
    })
  );

  // Featured Projects CRUD (supports direct multipart cover upload -> WebP <= 1200px)
  router.post(
    '/projects',
    uploadSingleFile.single('cover'),
    asyncHandler(async (req, res) => {
      const projectBodySchema = z.object({
        category_tag: z.string().trim().min(1).max(80),
        title: z.string().trim().min(1).max(150),
        description_id: z.string().trim().min(1),
        description_en: z.string().trim().min(1),
        live_demo_url: z.string().trim().max(255).optional().default(''),
        repo_url: z.string().trim().max(255).optional().default(''),
        display_order: z.coerce.number().int().min(0).optional().default(0),
      });

      const validated = projectBodySchema.parse(req.body);
      const techStack = parseStringArrayField(req.body?.tech_stack);
      const isPublished = parseBooleanField(req.body?.is_published, true);

      let coverImagePath = '/assets/project-ecommerce.jpg';
      if (req.file) {
        const processed = await processImageToWebp(req.file.buffer, req.file.mimetype, 1200);
        const filename = `project-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.webp`;
        coverImagePath = await repo.uploadStorageFile(
          'projects',
          filename,
          processed.buffer,
          processed.contentType
        );
      } else if (
        typeof req.body?.fallback_cover_path === 'string' &&
        req.body.fallback_cover_path.startsWith('/assets/')
      ) {
        coverImagePath = req.body.fallback_cover_path;
      }

      const created = await repo.createProject({
        ...validated,
        cover_image_path: coverImagePath,
        tech_stack: techStack,
        is_published: isPublished,
      });

      res.status(201).json({ project: created });
    })
  );

  router.put(
    '/projects/:id',
    uploadSingleFile.single('cover'),
    asyncHandler(async (req, res) => {
      const existing = await repo.getProjectById(req.params.id);
      if (!existing) {
        throw new HttpError(404, 'Project not found.');
      }

      const projectPatchSchema = z.object({
        category_tag: z.string().trim().min(1).max(80).optional(),
        title: z.string().trim().min(1).max(150).optional(),
        description_id: z.string().trim().min(1).optional(),
        description_en: z.string().trim().min(1).optional(),
        live_demo_url: z.string().trim().max(255).optional(),
        repo_url: z.string().trim().max(255).optional(),
        display_order: z.coerce.number().int().min(0).optional(),
      });

      const validatedPatch = projectPatchSchema.parse(req.body);
      const patch: Record<string, unknown> = { ...validatedPatch };

      if (req.body?.tech_stack !== undefined) {
        patch.tech_stack = parseStringArrayField(req.body.tech_stack);
      }
      if (req.body?.is_published !== undefined) {
        patch.is_published = parseBooleanField(req.body.is_published, existing.is_published);
      }

      if (req.file) {
        const processed = await processImageToWebp(req.file.buffer, req.file.mimetype, 1200);
        const filename = `project-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.webp`;
        const uploadedCover = await repo.uploadStorageFile(
          'projects',
          filename,
          processed.buffer,
          processed.contentType
        );
        await repo.deleteStorageFileIfManaged(existing.cover_image_path);
        patch.cover_image_path = uploadedCover;
      }

      const updated = await repo.updateProject(req.params.id, patch);
      res.json({ project: updated });
    })
  );

  router.delete(
    '/projects/:id',
    asyncHandler(async (req, res) => {
      const removed = await repo.deleteProject(req.params.id);
      await repo.deleteStorageFileIfManaged(removed.cover_image_path);
      res.json({ deleted: true, id: req.params.id });
    })
  );

  // Contact Messages Inbox
  router.get(
    '/messages',
    asyncHandler(async (_req, res) => {
      const messages = await repo.listContactMessages();
      res.json({ messages });
    })
  );

  router.patch(
    '/messages/:id',
    asyncHandler(async (req, res) => {
      const { is_read } = messagePatchSchema.parse(req.body || {});
      const updated = await repo.updateContactMessageRead(req.params.id, is_read);
      res.json({ message: updated });
    })
  );

  router.delete(
    '/messages/:id',
    asyncHandler(async (req, res) => {
      await repo.deleteContactMessage(req.params.id);
      res.json({ deleted: true, id: req.params.id });
    })
  );

  // Local dev reset endpoint
  router.post(
    '/reset',
    asyncHandler(async (_req, res) => {
      if (!repo.resetDemoData) {
        throw new HttpError(400, 'Reset is only available in local development mode.');
      }
      await repo.resetDemoData();
      const portfolio = await repo.getAdminPortfolio();
      const messages = await repo.listContactMessages();
      res.json({ portfolio, messages });
    })
  );

  return router;
}
