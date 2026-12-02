import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import {
  createSeedMessages,
  createSeedPortfolio,
  DEFAULT_PROFILE_ID,
  DEFAULT_ROLE_BADGE_OPTIONS,
} from '../data/seedData.js';
import type { ServerConfig } from '../config/env.js';
import type {
  AboutRoleHighlight,
  AdminUser,
  AuthResult,
  Certificate,
  ContactMessage,
  PortfolioPayload,
  Profile,
  Project,
  SkillCategory,
  WorkExperience,
} from '../types/portfolio.js';
import { HttpError } from '../utils/mediaProcessor.js';
import { verifyPassword } from '../utils/passwordHash.js';
import type {
  CertificateCreateInput,
  CertificateUpdateInput,
  ContactInput,
  ExperienceInput,
  PortfolioRepository,
  ProjectCreateInput,
  ProjectUpdateInput,
  RoleHighlightInput,
  SkillCategoryInput,
} from './types.js';

interface LocalDatabase {
  portfolio: PortfolioPayload;
  messages: ContactMessage[];
}

const STORAGE_URL_PREFIX = '/storage/portfolio-assets/';

export class LocalRepository implements PortfolioRepository {
  private readonly dbFilePath: string;
  private readonly storageRoot: string;
  private readonly adminEmail: string;
  private readonly adminPasswordHash: string;
  private readonly jwtSecret: string;
  private writeLock: Promise<void> = Promise.resolve();

  constructor(options: {
    dataDir: string;
    storageDir: string;
    adminEmail: string;
    adminPasswordHash: string;
    jwtSecret: string;
  }) {
    this.dbFilePath = path.join(options.dataDir, 'portfolio-db.json');
    this.storageRoot = path.resolve(options.storageDir);
    this.adminEmail = options.adminEmail.toLowerCase();
    this.adminPasswordHash = options.adminPasswordHash;
    this.jwtSecret = options.jwtSecret;
  }

  static fromConfig(config: ServerConfig, baseDir: string): LocalRepository {
    return new LocalRepository({
      dataDir: path.join(baseDir, 'data'),
      storageDir: path.join(baseDir, 'storage', config.supabaseStorageBucket),
      adminEmail: config.localAdminEmail,
      adminPasswordHash: config.localAdminPasswordHash,
      jwtSecret: config.localJwtSecret,
    });
  }

  getDriverName(): 'local' {
    return 'local';
  }

  private async ensureInitialized(): Promise<LocalDatabase> {
    await fs.mkdir(path.dirname(this.dbFilePath), { recursive: true });
    await fs.mkdir(this.storageRoot, { recursive: true });

    try {
      const raw = await fs.readFile(this.dbFilePath, 'utf-8');
      const parsed = JSON.parse(raw) as LocalDatabase;
      if (!Array.isArray(parsed.portfolio?.profile?.role_badge_options)) {
        parsed.portfolio.profile.role_badge_options = [...DEFAULT_ROLE_BADGE_OPTIONS];
      }
      if (!Array.isArray(parsed.portfolio?.certificates)) {
        parsed.portfolio.certificates = [];
      }
      parsed.portfolio.experiences = (parsed.portfolio.experiences || []).map((exp) => ({
        ...exp,
        experience_type: exp.experience_type === 'organization' ? 'organization' : 'work',
        role_points_id: Array.isArray(exp.role_points_id) ? exp.role_points_id : [],
        role_points_en: Array.isArray(exp.role_points_en) ? exp.role_points_en : [],
      }));
      parsed.portfolio.projects = (parsed.portfolio.projects || []).map((proj) => ({
        ...proj,
        gallery_images: Array.isArray(proj.gallery_images) ? proj.gallery_images : [],
      }));
      return parsed;
    } catch {
      const initial: LocalDatabase = {
        portfolio: createSeedPortfolio(),
        messages: createSeedMessages(),
      };
      await fs.writeFile(this.dbFilePath, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
  }

  private async withDb<T>(mutator: (db: LocalDatabase) => Promise<T> | T, persist = false): Promise<T> {
    let result!: T;
    const task = this.writeLock.then(async () => {
      const db = await this.ensureInitialized();
      result = await mutator(db);
      if (persist) {
        await fs.writeFile(this.dbFilePath, JSON.stringify(db, null, 2), 'utf-8');
      }
    });
    this.writeLock = task.catch(() => undefined);
    await task;
    return result;
  }

  async authenticateAdmin(email: string, password: string): Promise<AuthResult> {
    if (
      email.trim().toLowerCase() !== this.adminEmail ||
      !verifyPassword(password, this.adminPasswordHash)
    ) {
      throw new HttpError(401, 'Invalid admin email or password.');
    }

    const user: AdminUser = {
      id: DEFAULT_PROFILE_ID,
      email: this.adminEmail,
    };

    const token = jwt.sign({ sub: user.id, email: user.email, role: 'admin' }, this.jwtSecret, {
      expiresIn: '24h',
    });

    return { token, user };
  }

  async verifyAdminToken(token: string): Promise<AdminUser> {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as {
        sub?: string;
        email?: string;
        role?: string;
      };
      if (!decoded.sub || decoded.role !== 'admin') {
        throw new HttpError(403, 'Forbidden: invalid admin claim.');
      }
      return {
        id: decoded.sub,
        email: decoded.email || this.adminEmail,
      };
    } catch (err) {
      if (err instanceof HttpError) throw err;
      throw new HttpError(401, 'Unauthorized: invalid or expired token.');
    }
  }

  async getPublicPortfolio(): Promise<PortfolioPayload> {
    return this.withDb((db) => ({
      profile: { ...db.portfolio.profile },
      roleHighlights: [...db.portfolio.roleHighlights].sort(
        (a, b) => a.display_order - b.display_order
      ),
      skills: [...db.portfolio.skills]
        .sort((a, b) => a.display_order - b.display_order)
        .map((cat) => ({
          ...cat,
          skills: [...cat.skills].sort((a, b) => a.display_order - b.display_order),
        })),
      experiences: [...db.portfolio.experiences].sort(
        (a, b) => a.display_order - b.display_order
      ),
      projects: [...db.portfolio.projects]
        .filter((p) => p.is_published)
        .sort((a, b) => a.display_order - b.display_order),
      certificates: [...(db.portfolio.certificates || [])].sort(
        (a, b) => a.display_order - b.display_order
      ),
    }));
  }

  async getAdminPortfolio(): Promise<PortfolioPayload> {
    return this.withDb((db) => ({
      profile: { ...db.portfolio.profile },
      roleHighlights: [...db.portfolio.roleHighlights].sort(
        (a, b) => a.display_order - b.display_order
      ),
      skills: [...db.portfolio.skills]
        .sort((a, b) => a.display_order - b.display_order)
        .map((cat) => ({
          ...cat,
          skills: [...cat.skills].sort((a, b) => a.display_order - b.display_order),
        })),
      experiences: [...db.portfolio.experiences].sort(
        (a, b) => a.display_order - b.display_order
      ),
      projects: [...db.portfolio.projects].sort((a, b) => a.display_order - b.display_order),
      certificates: [...(db.portfolio.certificates || [])].sort(
        (a, b) => a.display_order - b.display_order
      ),
    }));
  }

  async updateProfile(patch: Partial<Profile>): Promise<Profile> {
    return this.withDb((db) => {
      const updated: Profile = {
        ...db.portfolio.profile,
        ...patch,
        id: db.portfolio.profile.id,
        updated_at: new Date().toISOString(),
      };
      db.portfolio.profile = updated;
      return updated;
    }, true);
  }

  async uploadStorageFile(
    folder: string,
    filename: string,
    buffer: Buffer
  ): Promise<string> {
    const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '');
    const safeFile = path.basename(filename).replace(/[^a-zA-Z0-9._-]/g, '_');
    const targetDir = path.join(this.storageRoot, safeFolder);
    await fs.mkdir(targetDir, { recursive: true });
    const targetPath = path.join(targetDir, safeFile);
    await fs.writeFile(targetPath, buffer);
    return `${STORAGE_URL_PREFIX}${safeFolder}/${safeFile}`;
  }

  async deleteStorageFileIfManaged(fileUrlOrPath: string | null | undefined): Promise<void> {
    if (!fileUrlOrPath || !fileUrlOrPath.startsWith(STORAGE_URL_PREFIX)) {
      return;
    }
    const rel = fileUrlOrPath.slice(STORAGE_URL_PREFIX.length);
    const resolved = path.resolve(this.storageRoot, rel);
    if (!resolved.startsWith(this.storageRoot + path.sep)) {
      return;
    }
    await fs.unlink(resolved).catch(() => undefined);
  }

  async createRoleHighlight(input: RoleHighlightInput): Promise<AboutRoleHighlight> {
    return this.withDb((db) => {
      const item: AboutRoleHighlight = {
        id: `rh-${crypto.randomUUID()}`,
        profile_id: db.portfolio.profile.id,
        role_title: input.role_title,
        icon_name: input.icon_name,
        tech_tags: input.tech_tags,
        display_order: input.display_order,
        created_at: new Date().toISOString(),
      };
      db.portfolio.roleHighlights.push(item);
      return item;
    }, true);
  }

  async updateRoleHighlight(
    id: string,
    patch: Partial<RoleHighlightInput>
  ): Promise<AboutRoleHighlight> {
    return this.withDb((db) => {
      const idx = db.portfolio.roleHighlights.findIndex((item) => item.id === id);
      if (idx === -1) throw new HttpError(404, 'Role highlight not found.');
      const updated = { ...db.portfolio.roleHighlights[idx], ...patch };
      db.portfolio.roleHighlights[idx] = updated;
      return updated;
    }, true);
  }

  async deleteRoleHighlight(id: string): Promise<void> {
    return this.withDb((db) => {
      const initialLen = db.portfolio.roleHighlights.length;
      db.portfolio.roleHighlights = db.portfolio.roleHighlights.filter((item) => item.id !== id);
      if (db.portfolio.roleHighlights.length === initialLen) {
        throw new HttpError(404, 'Role highlight not found.');
      }
    }, true);
  }

  async createSkillCategory(input: SkillCategoryInput): Promise<SkillCategory> {
    return this.withDb((db) => {
      const catId = `sc-${crypto.randomUUID()}`;
      const category: SkillCategory = {
        id: catId,
        profile_id: db.portfolio.profile.id,
        category_name_id: input.category_name_id,
        category_name_en: input.category_name_en,
        icon_name: input.icon_name,
        accent_color: input.accent_color,
        display_order: input.display_order,
        created_at: new Date().toISOString(),
        skills: input.skillNames.map((name, idx) => ({
          id: `sk-${crypto.randomUUID()}`,
          category_id: catId,
          skill_name: name,
          display_order: idx + 1,
        })),
      };
      db.portfolio.skills.push(category);
      return category;
    }, true);
  }

  async updateSkillCategory(
    id: string,
    patch: Partial<SkillCategoryInput>
  ): Promise<SkillCategory> {
    return this.withDb((db) => {
      const idx = db.portfolio.skills.findIndex((c) => c.id === id);
      if (idx === -1) throw new HttpError(404, 'Skill category not found.');
      const existing = db.portfolio.skills[idx];
      const { skillNames, ...rest } = patch;

      const updated: SkillCategory = {
        ...existing,
        ...rest,
        skills:
          skillNames !== undefined
            ? skillNames.map((name, i) => ({
                id: `sk-${crypto.randomUUID()}`,
                category_id: id,
                skill_name: name,
                display_order: i + 1,
              }))
            : existing.skills,
      };
      db.portfolio.skills[idx] = updated;
      return updated;
    }, true);
  }

  async deleteSkillCategory(id: string): Promise<void> {
    return this.withDb((db) => {
      const initialLen = db.portfolio.skills.length;
      db.portfolio.skills = db.portfolio.skills.filter((c) => c.id !== id);
      if (db.portfolio.skills.length === initialLen) {
        throw new HttpError(404, 'Skill category not found.');
      }
    }, true);
  }

  async createExperience(input: ExperienceInput): Promise<WorkExperience> {
    return this.withDb((db) => {
      const item: WorkExperience = {
        id: `exp-${crypto.randomUUID()}`,
        profile_id: db.portfolio.profile.id,
        experience_type: input.experience_type || 'work',
        position_title: input.position_title,
        company_name: input.company_name,
        period_label_id: input.period_label_id,
        period_label_en: input.period_label_en,
        description_id: input.description_id,
        description_en: input.description_en,
        role_points_id: input.role_points_id || [],
        role_points_en: input.role_points_en || [],
        display_order: input.display_order,
        created_at: new Date().toISOString(),
      };
      db.portfolio.experiences.push(item);
      return item;
    }, true);
  }

  async updateExperience(
    id: string,
    patch: Partial<ExperienceInput>
  ): Promise<WorkExperience> {
    return this.withDb((db) => {
      const idx = db.portfolio.experiences.findIndex((e) => e.id === id);
      if (idx === -1) throw new HttpError(404, 'Work experience not found.');
      const updated = { ...db.portfolio.experiences[idx], ...patch };
      db.portfolio.experiences[idx] = updated;
      return updated;
    }, true);
  }

  async deleteExperience(id: string): Promise<void> {
    return this.withDb((db) => {
      const initialLen = db.portfolio.experiences.length;
      db.portfolio.experiences = db.portfolio.experiences.filter((e) => e.id !== id);
      if (db.portfolio.experiences.length === initialLen) {
        throw new HttpError(404, 'Work experience not found.');
      }
    }, true);
  }

  async getProjectById(id: string): Promise<Project | null> {
    return this.withDb((db) => db.portfolio.projects.find((p) => p.id === id) ?? null);
  }

  async createProject(input: ProjectCreateInput): Promise<Project> {
    return this.withDb((db) => {
      const now = new Date().toISOString();
      const project: Project = {
        id: `proj-${crypto.randomUUID()}`,
        profile_id: db.portfolio.profile.id,
        category_tag: input.category_tag,
        title: input.title,
        cover_image_path: input.cover_image_path,
        gallery_images: input.gallery_images || [],
        description_id: input.description_id,
        description_en: input.description_en,
        tech_stack: input.tech_stack,
        live_demo_url: input.live_demo_url,
        repo_url: input.repo_url,
        is_published: input.is_published,
        display_order: input.display_order,
        created_at: now,
        updated_at: now,
      };
      db.portfolio.projects.push(project);
      return project;
    }, true);
  }

  async updateProject(id: string, patch: ProjectUpdateInput): Promise<Project> {
    return this.withDb((db) => {
      const idx = db.portfolio.projects.findIndex((p) => p.id === id);
      if (idx === -1) throw new HttpError(404, 'Project not found.');
      const updated: Project = {
        ...db.portfolio.projects[idx],
        ...patch,
        updated_at: new Date().toISOString(),
      };
      db.portfolio.projects[idx] = updated;
      return updated;
    }, true);
  }

  async deleteProject(id: string): Promise<Project> {
    return this.withDb((db) => {
      const idx = db.portfolio.projects.findIndex((p) => p.id === id);
      if (idx === -1) throw new HttpError(404, 'Project not found.');
      const [removed] = db.portfolio.projects.splice(idx, 1);
      return removed;
    }, true);
  }

  async getCertificateById(id: string): Promise<Certificate | null> {
    return this.withDb(
      (db) => (db.portfolio.certificates || []).find((c) => c.id === id) ?? null
    );
  }

  async createCertificate(input: CertificateCreateInput): Promise<Certificate> {
    return this.withDb((db) => {
      const now = new Date().toISOString();
      const certificate: Certificate = {
        id: `cert-${crypto.randomUUID()}`,
        profile_id: db.portfolio.profile.id,
        title: input.title,
        issuer: input.issuer,
        issue_year: input.issue_year,
        expiry_year: input.expiry_year || '',
        score: input.score || '',
        image_path: input.image_path || '',
        show_image: input.show_image,
        display_order: input.display_order,
        created_at: now,
        updated_at: now,
      };
      if (!Array.isArray(db.portfolio.certificates)) {
        db.portfolio.certificates = [];
      }
      db.portfolio.certificates.push(certificate);
      return certificate;
    }, true);
  }

  async updateCertificate(id: string, patch: CertificateUpdateInput): Promise<Certificate> {
    return this.withDb((db) => {
      const list = db.portfolio.certificates || [];
      const idx = list.findIndex((c) => c.id === id);
      if (idx === -1) throw new HttpError(404, 'Certificate not found.');
      const updated: Certificate = {
        ...list[idx],
        ...patch,
        updated_at: new Date().toISOString(),
      };
      list[idx] = updated;
      return updated;
    }, true);
  }

  async deleteCertificate(id: string): Promise<Certificate> {
    return this.withDb((db) => {
      const list = db.portfolio.certificates || [];
      const idx = list.findIndex((c) => c.id === id);
      if (idx === -1) throw new HttpError(404, 'Certificate not found.');
      const [removed] = list.splice(idx, 1);
      return removed;
    }, true);
  }

  async createContactMessage(input: ContactInput): Promise<ContactMessage> {
    return this.withDb((db) => {
      const msg: ContactMessage = {
        id: `msg-${crypto.randomUUID()}`,
        profile_id: db.portfolio.profile.id,
        sender_name: input.sender_name,
        sender_email: input.sender_email,
        message_body: input.message_body,
        is_read: false,
        created_at: new Date().toISOString(),
      };
      db.messages.unshift(msg);
      return msg;
    }, true);
  }

  async listContactMessages(): Promise<ContactMessage[]> {
    return this.withDb((db) =>
      [...db.messages].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
    );
  }

  async updateContactMessageRead(id: string, isRead: boolean): Promise<ContactMessage> {
    return this.withDb((db) => {
      const idx = db.messages.findIndex((m) => m.id === id);
      if (idx === -1) throw new HttpError(404, 'Contact message not found.');
      db.messages[idx] = { ...db.messages[idx], is_read: isRead };
      return db.messages[idx];
    }, true);
  }

  async deleteContactMessage(id: string): Promise<void> {
    return this.withDb((db) => {
      const initialLen = db.messages.length;
      db.messages = db.messages.filter((m) => m.id !== id);
      if (db.messages.length === initialLen) {
        throw new HttpError(404, 'Contact message not found.');
      }
    }, true);
  }

  async resetDemoData(): Promise<void> {
    await fs.rm(this.storageRoot, { recursive: true, force: true }).catch(() => undefined);
    await this.withDb((db) => {
      db.portfolio = createSeedPortfolio();
      db.messages = createSeedMessages();
    }, true);
  }
}
