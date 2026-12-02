export type AccentColor = 'emerald' | 'sky' | 'indigo' | 'amber' | 'violet' | 'cyan';

export type ExperienceType = 'work' | 'organization';

export interface Profile {
  id: string;
  full_name: string;
  hero_brand_name: string;
  role_badge_options: string[];
  active_role_badges: string[];
  marquee_roles: string[];
  about_bio_id: string;
  about_bio_en: string;
  casual_photo_path: string;
  formal_photo_path: string;
  cv_file_path: string;
  cv_file_name: string;
  is_available_for_work: boolean;
  available_label_id: string;
  available_label_en: string;
  email: string;
  github_url: string;
  linkedin_url: string;
  instagram_url: string;
  updated_at: string;
}

export interface AboutRoleHighlight {
  id: string;
  profile_id: string;
  role_title: string;
  icon_name: string;
  tech_tags: string[];
  display_order: number;
  created_at: string;
}

export interface SkillItem {
  id: string;
  category_id: string;
  skill_name: string;
  display_order: number;
}

export interface SkillCategory {
  id: string;
  profile_id: string;
  category_name_id: string;
  category_name_en: string;
  icon_name: string;
  accent_color: AccentColor;
  display_order: number;
  created_at: string;
  skills: SkillItem[];
}

export interface WorkExperience {
  id: string;
  profile_id: string;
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
  created_at: string;
}

export interface Project {
  id: string;
  profile_id: string;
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
  created_at: string;
  updated_at: string;
}

export interface Certificate {
  id: string;
  profile_id: string;
  title: string;
  issuer: string;
  issue_year: string;
  expiry_year: string;
  score: string;
  image_path: string;
  show_image: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  profile_id: string;
  sender_name: string;
  sender_email: string;
  message_body: string;
  is_read: boolean;
  created_at: string;
}

export interface PortfolioPayload {
  profile: Profile;
  roleHighlights: AboutRoleHighlight[];
  skills: SkillCategory[];
  experiences: WorkExperience[];
  projects: Project[];
  certificates: Certificate[];
}

export interface AdminUser {
  id: string;
  email: string;
}

export interface AuthResult {
  token: string;
  user: AdminUser;
}
