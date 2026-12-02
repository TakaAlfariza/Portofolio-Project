import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import WebSocket from 'ws';
import { DEFAULT_ROLE_BADGE_OPTIONS } from '../data/seedData.js';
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
  SkillItem,
  WorkExperience,
} from '../types/portfolio.js';
import { HttpError } from '../utils/mediaProcessor.js';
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

export class SupabaseRepository implements PortfolioRepository {
  private readonly adminClient: SupabaseClient;
  private readonly anonClient: SupabaseClient;
  private readonly bucket: string;
  private readonly configuredAdminUserId: string;
  private readonly storagePublicPrefix: string;

  constructor(config: ServerConfig) {
    if (typeof globalThis.WebSocket === 'undefined') {
      globalThis.WebSocket = WebSocket as unknown as typeof globalThis.WebSocket;
    }

    const clientOptions = {
      auth: { autoRefreshToken: false, persistSession: false },
      realtime: { transport: WebSocket as unknown as typeof globalThis.WebSocket },
    };

    this.adminClient = createClient(config.supabaseUrl, config.supabaseServiceRoleKey, clientOptions);
    this.anonClient = createClient(config.supabaseUrl, config.supabaseAnonKey, clientOptions);
    this.bucket = config.supabaseStorageBucket;
    this.configuredAdminUserId = config.adminUserId;
    this.storagePublicPrefix = `${config.supabaseUrl.replace(/\/$/, '')}/storage/v1/object/public/${this.bucket}/`;
  }

  getDriverName(): 'supabase' {
    return 'supabase';
  }

  private async resolveOwnerProfileId(): Promise<string> {
    if (this.configuredAdminUserId) {
      return this.configuredAdminUserId;
    }
    const { data, error } = await this.adminClient
      .from('profiles')
      .select('id')
      .limit(1)
      .single();
    if (error || !data?.id) {
      throw new HttpError(500, 'No owner profile configured in Supabase profiles table.');
    }
    return data.id as string;
  }

  async authenticateAdmin(email: string, password: string): Promise<AuthResult> {
    const { data, error } = await this.anonClient.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.session || !data.user) {
      throw new HttpError(401, error?.message || 'Invalid Supabase credentials.');
    }

    if (this.configuredAdminUserId && data.user.id !== this.configuredAdminUserId) {
      throw new HttpError(403, 'Forbidden: user is not the configured portfolio admin.');
    }

    return {
      token: data.session.access_token,
      user: {
        id: data.user.id,
        email: data.user.email || email,
      },
    };
  }

  async verifyAdminToken(token: string): Promise<AdminUser> {
    const { data, error } = await this.adminClient.auth.getUser(token);
    if (error || !data.user) {
      throw new HttpError(401, 'Unauthorized: invalid or expired Supabase JWT.');
    }

    const ownerId = await this.resolveOwnerProfileId();
    if (data.user.id !== ownerId) {
      throw new HttpError(403, 'Forbidden: account does not own this portfolio.');
    }

    return {
      id: data.user.id,
      email: data.user.email || '',
    };
  }

  private async fetchPortfolio(includeDrafts: boolean): Promise<PortfolioPayload> {
    const profileId = await this.resolveOwnerProfileId();

    const [profileRes, highlightsRes, categoriesRes, skillsRes, expRes, projectsRes, certsRes] =
      await Promise.all([
        this.adminClient.from('profiles').select('*').eq('id', profileId).single(),
        this.adminClient
          .from('about_role_highlights')
          .select('*')
          .eq('profile_id', profileId)
          .order('display_order', { ascending: true }),
        this.adminClient
          .from('skill_categories')
          .select('*')
          .eq('profile_id', profileId)
          .order('display_order', { ascending: true }),
        this.adminClient.from('skills').select('*').order('display_order', { ascending: true }),
        this.adminClient
          .from('work_experiences')
          .select('*')
          .eq('profile_id', profileId)
          .order('display_order', { ascending: true }),
        includeDrafts
          ? this.adminClient
            .from('projects')
            .select('*')
            .eq('profile_id', profileId)
            .order('display_order', { ascending: true })
          : this.adminClient
            .from('projects')
            .select('*')
            .eq('profile_id', profileId)
            .eq('is_published', true)
            .order('display_order', { ascending: true }),
        this.adminClient
          .from('certificates')
          .select('*')
          .eq('profile_id', profileId)
          .order('display_order', { ascending: true }),
      ]);

    if (profileRes.error || !profileRes.data) {
      throw new HttpError(500, profileRes.error?.message || 'Failed to load profile.');
    }

    const skillItems = (skillsRes.data || []) as SkillItem[];
    const categories = ((categoriesRes.data || []) as Omit<SkillCategory, 'skills'>[]).map(
      (cat) => ({
        ...cat,
        skills: skillItems.filter((s) => s.category_id === cat.id),
      })
    );

    const rawProfile = profileRes.data as Profile;
    const normalizedProfile: Profile = {
      ...rawProfile,
      role_badge_options:
        Array.isArray(rawProfile.role_badge_options) && rawProfile.role_badge_options.length > 0
          ? rawProfile.role_badge_options
          : [...DEFAULT_ROLE_BADGE_OPTIONS],
    };

    const experiences = ((expRes.data || []) as WorkExperience[]).map((exp) => ({
      ...exp,
      experience_type: exp.experience_type === 'organization' ? ('organization' as const) : ('work' as const),
      role_points_id: Array.isArray(exp.role_points_id) ? exp.role_points_id : [],
      role_points_en: Array.isArray(exp.role_points_en) ? exp.role_points_en : [],
    }));

    const projects = ((projectsRes.data || []) as Project[]).map((proj) => ({
      ...proj,
      gallery_images: Array.isArray(proj.gallery_images) ? proj.gallery_images : [],
    }));

    const certificates = certsRes.error ? [] : ((certsRes.data || []) as Certificate[]);

    return {
      profile: normalizedProfile,
      roleHighlights: (highlightsRes.data || []) as AboutRoleHighlight[],
      skills: categories,
      experiences,
      projects,
      certificates,
    };
  }

  async getPublicPortfolio(): Promise<PortfolioPayload> {
    return this.fetchPortfolio(false);
  }

  async getAdminPortfolio(): Promise<PortfolioPayload> {
    return this.fetchPortfolio(true);
  }

  async updateProfile(patch: Partial<Profile>): Promise<Profile> {
    const profileId = await this.resolveOwnerProfileId();
    const { id: _ignoreId, ...safePatch } = patch;
    const { data, error } = await this.adminClient
      .from('profiles')
      .update({ ...safePatch, updated_at: new Date().toISOString() })
      .eq('id', profileId)
      .select()
      .single();

    if (error || !data) {
      throw new HttpError(500, error?.message || 'Failed to update profile.');
    }
    return data as Profile;
  }

  async uploadStorageFile(
    folder: string,
    filename: string,
    buffer: Buffer,
    contentType: string
  ): Promise<string> {
    const objectPath = `${folder}/${filename}`;
    const { error } = await this.adminClient.storage
      .from(this.bucket)
      .upload(objectPath, buffer, { contentType, upsert: true });

    if (error) {
      throw new HttpError(500, `Storage upload failed: ${error.message}`);
    }

    const { data } = this.adminClient.storage.from(this.bucket).getPublicUrl(objectPath);
    return data.publicUrl;
  }

  async deleteStorageFileIfManaged(fileUrlOrPath: string | null | undefined): Promise<void> {
    if (!fileUrlOrPath || !fileUrlOrPath.startsWith(this.storagePublicPrefix)) {
      return;
    }
    const objectPath = decodeURIComponent(fileUrlOrPath.slice(this.storagePublicPrefix.length));
    await this.adminClient.storage.from(this.bucket).remove([objectPath]).catch(() => undefined);
  }

  async createRoleHighlight(input: RoleHighlightInput): Promise<AboutRoleHighlight> {
    const profileId = await this.resolveOwnerProfileId();
    const { data, error } = await this.adminClient
      .from('about_role_highlights')
      .insert({ ...input, profile_id: profileId })
      .select()
      .single();
    if (error || !data) throw new HttpError(500, error?.message || 'Failed to create role highlight.');
    return data as AboutRoleHighlight;
  }

  async updateRoleHighlight(
    id: string,
    patch: Partial<RoleHighlightInput>
  ): Promise<AboutRoleHighlight> {
    const { data, error } = await this.adminClient
      .from('about_role_highlights')
      .update(patch)
      .eq('id', id)
      .select()
      .single();
    if (error || !data) throw new HttpError(404, 'Role highlight not found.');
    return data as AboutRoleHighlight;
  }

  async deleteRoleHighlight(id: string): Promise<void> {
    const { error, count } = await this.adminClient
      .from('about_role_highlights')
      .delete({ count: 'exact' })
      .eq('id', id);
    if (error) throw new HttpError(500, error.message);
    if (count === 0) throw new HttpError(404, 'Role highlight not found.');
  }

  async createSkillCategory(input: SkillCategoryInput): Promise<SkillCategory> {
    const profileId = await this.resolveOwnerProfileId();
    const { skillNames, ...categoryFields } = input;
    const { data: catData, error: catError } = await this.adminClient
      .from('skill_categories')
      .insert({ ...categoryFields, profile_id: profileId })
      .select()
      .single();
    if (catError || !catData) {
      throw new HttpError(500, catError?.message || 'Failed to create skill category.');
    }

    let insertedSkills: SkillItem[] = [];
    if (skillNames.length > 0) {
      const rows = skillNames.map((name, idx) => ({
        category_id: catData.id,
        skill_name: name,
        display_order: idx + 1,
      }));
      const { data: skData, error: skError } = await this.adminClient
        .from('skills')
        .insert(rows)
        .select();
      if (skError) throw new HttpError(500, skError.message);
      insertedSkills = (skData || []) as SkillItem[];
    }

    return { ...(catData as Omit<SkillCategory, 'skills'>), skills: insertedSkills };
  }

  async updateSkillCategory(
    id: string,
    patch: Partial<SkillCategoryInput>
  ): Promise<SkillCategory> {
    const { skillNames, ...categoryPatch } = patch;

    if (Object.keys(categoryPatch).length > 0) {
      const { error } = await this.adminClient
        .from('skill_categories')
        .update(categoryPatch)
        .eq('id', id);
      if (error) throw new HttpError(500, error.message);
    }

    const { data: catData, error: fetchErr } = await this.adminClient
      .from('skill_categories')
      .select('*')
      .eq('id', id)
      .single();
    if (fetchErr || !catData) throw new HttpError(404, 'Skill category not found.');

    if (skillNames !== undefined) {
      await this.adminClient.from('skills').delete().eq('category_id', id);
      if (skillNames.length > 0) {
        const rows = skillNames.map((name, idx) => ({
          category_id: id,
          skill_name: name,
          display_order: idx + 1,
        }));
        const { error: insErr } = await this.adminClient.from('skills').insert(rows);
        if (insErr) throw new HttpError(500, insErr.message);
      }
    }

    const { data: skillsData } = await this.adminClient
      .from('skills')
      .select('*')
      .eq('category_id', id)
      .order('display_order', { ascending: true });

    return {
      ...(catData as Omit<SkillCategory, 'skills'>),
      skills: (skillsData || []) as SkillItem[],
    };
  }

  async deleteSkillCategory(id: string): Promise<void> {
    const { error, count } = await this.adminClient
      .from('skill_categories')
      .delete({ count: 'exact' })
      .eq('id', id);
    if (error) throw new HttpError(500, error.message);
    if (count === 0) throw new HttpError(404, 'Skill category not found.');
  }

  async createExperience(input: ExperienceInput): Promise<WorkExperience> {
    const profileId = await this.resolveOwnerProfileId();
    const { data, error } = await this.adminClient
      .from('work_experiences')
      .insert({ ...input, profile_id: profileId })
      .select()
      .single();
    if (error || !data) throw new HttpError(500, error?.message || 'Failed to create experience.');
    return data as WorkExperience;
  }

  async updateExperience(
    id: string,
    patch: Partial<ExperienceInput>
  ): Promise<WorkExperience> {
    const { data, error } = await this.adminClient
      .from('work_experiences')
      .update(patch)
      .eq('id', id)
      .select()
      .single();
    if (error || !data) throw new HttpError(404, 'Work experience not found.');
    return data as WorkExperience;
  }

  async deleteExperience(id: string): Promise<void> {
    const { error, count } = await this.adminClient
      .from('work_experiences')
      .delete({ count: 'exact' })
      .eq('id', id);
    if (error) throw new HttpError(500, error.message);
    if (count === 0) throw new HttpError(404, 'Work experience not found.');
  }

  async getProjectById(id: string): Promise<Project | null> {
    const { data, error } = await this.adminClient
      .from('projects')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw new HttpError(500, error.message);
    return (data as Project | null) ?? null;
  }

  async createProject(input: ProjectCreateInput): Promise<Project> {
    const profileId = await this.resolveOwnerProfileId();
    const { data, error } = await this.adminClient
      .from('projects')
      .insert({ ...input, profile_id: profileId })
      .select()
      .single();
    if (error || !data) throw new HttpError(500, error?.message || 'Failed to create project.');
    return data as Project;
  }

  async updateProject(id: string, patch: ProjectUpdateInput): Promise<Project> {
    const { data, error } = await this.adminClient
      .from('projects')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error || !data) throw new HttpError(404, 'Project not found.');
    return data as Project;
  }

  async deleteProject(id: string): Promise<Project> {
    const existing = await this.getProjectById(id);
    if (!existing) throw new HttpError(404, 'Project not found.');
    const { error } = await this.adminClient.from('projects').delete().eq('id', id);
    if (error) throw new HttpError(500, error.message);
    return existing;
  }

  async getCertificateById(id: string): Promise<Certificate | null> {
    const { data, error } = await this.adminClient
      .from('certificates')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw new HttpError(500, error.message);
    return (data as Certificate | null) ?? null;
  }

  async createCertificate(input: CertificateCreateInput): Promise<Certificate> {
    const profileId = await this.resolveOwnerProfileId();
    const { data, error } = await this.adminClient
      .from('certificates')
      .insert({ ...input, profile_id: profileId })
      .select()
      .single();
    if (error || !data) throw new HttpError(500, error?.message || 'Failed to create certificate.');
    return data as Certificate;
  }

  async updateCertificate(id: string, patch: CertificateUpdateInput): Promise<Certificate> {
    const { data, error } = await this.adminClient
      .from('certificates')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error || !data) throw new HttpError(404, 'Certificate not found.');
    return data as Certificate;
  }

  async deleteCertificate(id: string): Promise<Certificate> {
    const existing = await this.getCertificateById(id);
    if (!existing) throw new HttpError(404, 'Certificate not found.');
    const { error } = await this.adminClient.from('certificates').delete().eq('id', id);
    if (error) throw new HttpError(500, error.message);
    return existing;
  }

  async createContactMessage(input: ContactInput): Promise<ContactMessage> {
    const profileId = await this.resolveOwnerProfileId();
    const { data, error } = await this.adminClient
      .from('contact_messages')
      .insert({ ...input, profile_id: profileId })
      .select()
      .single();
    if (error || !data) {
      throw new HttpError(500, error?.message || 'Failed to save contact message.');
    }
    return data as ContactMessage;
  }

  async listContactMessages(): Promise<ContactMessage[]> {
    const profileId = await this.resolveOwnerProfileId();
    const { data, error } = await this.adminClient
      .from('contact_messages')
      .select('*')
      .eq('profile_id', profileId)
      .order('created_at', { ascending: false });
    if (error) throw new HttpError(500, error.message);
    return (data || []) as ContactMessage[];
  }

  async updateContactMessageRead(id: string, isRead: boolean): Promise<ContactMessage> {
    const { data, error } = await this.adminClient
      .from('contact_messages')
      .update({ is_read: isRead })
      .eq('id', id)
      .select()
      .single();
    if (error || !data) throw new HttpError(404, 'Contact message not found.');
    return data as ContactMessage;
  }

  async deleteContactMessage(id: string): Promise<void> {
    const { error, count } = await this.adminClient
      .from('contact_messages')
      .delete({ count: 'exact' })
      .eq('id', id);
    if (error) throw new HttpError(500, error.message);
    if (count === 0) throw new HttpError(404, 'Contact message not found.');
  }
}
