import type {
  AboutRoleHighlight,
  AccentColor,
  AdminUser,
  AuthResult,
  Certificate,
  ContactMessage,
  ExperienceType,
  PortfolioPayload,
  Profile,
  Project,
  SkillCategory,
  WorkExperience,
} from '../types/portfolio.js';

export interface RoleHighlightInput {
  role_title: string;
  icon_name: string;
  tech_tags: string[];
  display_order: number;
}

export interface SkillCategoryInput {
  category_name_id: string;
  category_name_en: string;
  icon_name: string;
  accent_color: AccentColor;
  display_order: number;
  skillNames: string[];
}

export interface ExperienceInput {
  experience_type: ExperienceType;
  position_title: string;
  company_name: string;
  period_label_id: string;
  period_label_en: string;
  description_id: string;
  description_en: string;
  role_points_id: string[];
  role_points_en: string[];
  display_order: number;
}

export interface ProjectCreateInput {
  category_tag: string;
  title: string;
  cover_image_path: string;
  gallery_images: string[];
  description_id: string;
  description_en: string;
  tech_stack: string[];
  live_demo_url: string;
  repo_url: string;
  is_published: boolean;
  display_order: number;
}

export type ProjectUpdateInput = Partial<ProjectCreateInput>;

export interface CertificateCreateInput {
  title: string;
  issuer: string;
  issue_year: string;
  expiry_year: string;
  score: string;
  image_path: string;
  show_image: boolean;
  display_order: number;
}

export type CertificateUpdateInput = Partial<CertificateCreateInput>;

export interface ContactInput {
  sender_name: string;
  sender_email: string;
  message_body: string;
}

export interface PortfolioRepository {
  getDriverName(): 'local' | 'supabase';
  authenticateAdmin(email: string, password: string): Promise<AuthResult>;
  verifyAdminToken(token: string): Promise<AdminUser>;

  getPublicPortfolio(): Promise<PortfolioPayload>;
  getAdminPortfolio(): Promise<PortfolioPayload>;

  updateProfile(patch: Partial<Profile>): Promise<Profile>;

  uploadStorageFile(
    folder: string,
    filename: string,
    buffer: Buffer,
    contentType: string
  ): Promise<string>;
  deleteStorageFileIfManaged(fileUrlOrPath: string | null | undefined): Promise<void>;

  createRoleHighlight(input: RoleHighlightInput): Promise<AboutRoleHighlight>;
  updateRoleHighlight(id: string, patch: Partial<RoleHighlightInput>): Promise<AboutRoleHighlight>;
  deleteRoleHighlight(id: string): Promise<void>;

  createSkillCategory(input: SkillCategoryInput): Promise<SkillCategory>;
  updateSkillCategory(id: string, patch: Partial<SkillCategoryInput>): Promise<SkillCategory>;
  deleteSkillCategory(id: string): Promise<void>;

  createExperience(input: ExperienceInput): Promise<WorkExperience>;
  updateExperience(id: string, patch: Partial<ExperienceInput>): Promise<WorkExperience>;
  deleteExperience(id: string): Promise<void>;

  getProjectById(id: string): Promise<Project | null>;
  createProject(input: ProjectCreateInput): Promise<Project>;
  updateProject(id: string, patch: ProjectUpdateInput): Promise<Project>;
  deleteProject(id: string): Promise<Project>;

  getCertificateById(id: string): Promise<Certificate | null>;
  createCertificate(input: CertificateCreateInput): Promise<Certificate>;
  updateCertificate(id: string, patch: CertificateUpdateInput): Promise<Certificate>;
  deleteCertificate(id: string): Promise<Certificate>;

  createContactMessage(input: ContactInput): Promise<ContactMessage>;
  listContactMessages(): Promise<ContactMessage[]>;
  updateContactMessageRead(id: string, isRead: boolean): Promise<ContactMessage>;
  deleteContactMessage(id: string): Promise<void>;

  resetDemoData?(): Promise<void>;
}
