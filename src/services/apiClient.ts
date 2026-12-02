import type {
  AboutRoleHighlight,
  Certificate,
  ContactMessage,
  PortfolioData,
  Profile,
  Project,
  SkillCategory,
  WorkExperience,
} from '../types/portfolio';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export interface BackendPortfolioPayload {
  profile: Profile;
  roleHighlights: AboutRoleHighlight[];
  skills: SkillCategory[];
  experiences: WorkExperience[];
  projects: Project[];
  certificates?: Certificate[];
}

export interface HealthResponse {
  status: string;
  driver: 'local' | 'supabase';
  timestamp: string;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof payload?.error === 'string'
        ? payload.error
        : `Request failed with status ${res.status}`;
    throw new ApiError(res.status, message);
  }
  return payload as T;
}

export function mapBackendPortfolio(raw: BackendPortfolioPayload): PortfolioData {
  return {
    profile: raw.profile,
    roleHighlights: raw.roleHighlights || [],
    skillCategories: raw.skills || [],
    experiences: (raw.experiences || []).map((exp) => ({
      ...exp,
      experience_type: exp.experience_type === 'organization' ? 'organization' : 'work',
      role_points_id: Array.isArray(exp.role_points_id) ? exp.role_points_id : [],
      role_points_en: Array.isArray(exp.role_points_en) ? exp.role_points_en : [],
    })),
    projects: (raw.projects || []).map((proj) => ({
      ...proj,
      gallery_images: Array.isArray(proj.gallery_images) ? proj.gallery_images : [],
    })),
    certificates: raw.certificates || [],
  };
}

export function getApiBase(): string {
  return API_BASE;
}

export const apiClient = {
  health(): Promise<HealthResponse> {
    return requestJson<HealthResponse>('/api/v1/health');
  },

  async getPublicPortfolio(): Promise<PortfolioData> {
    const raw = await requestJson<BackendPortfolioPayload>('/api/v1/portfolio');
    return mapBackendPortfolio(raw);
  },

  submitContact(payload: {
    sender_name: string;
    sender_email: string;
    message_body: string;
  }): Promise<{ message: string; data: ContactMessage }> {
    return requestJson('/api/v1/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  loginAdmin(
    email: string,
    password: string
  ): Promise<{ token: string; user: { id: string; email: string } }> {
    return requestJson('/api/v1/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  getAdminMe(token: string): Promise<{ user: { id: string; email: string } }> {
    return requestJson('/api/v1/admin/auth/me', {}, token);
  },

  async getAdminPortfolio(token: string): Promise<PortfolioData> {
    const raw = await requestJson<BackendPortfolioPayload>('/api/v1/admin/portfolio', {}, token);
    return mapBackendPortfolio(raw);
  },

  updateProfile(token: string, patch: Partial<Profile>): Promise<{ profile: Profile }> {
    const allowedPatch: Record<string, unknown> = {};
    const keys = [
      'full_name',
      'hero_brand_name',
      'role_badge_options',
      'active_role_badges',
      'marquee_roles',
      'about_bio_id',
      'about_bio_en',
      'is_available_for_work',
      'available_label_id',
      'available_label_en',
      'email',
      'github_url',
      'linkedin_url',
      'instagram_url',
    ] as const;
    for (const k of keys) {
      if (patch[k] !== undefined) {
        allowedPatch[k] = patch[k];
      }
    }
    return requestJson(
      '/api/v1/admin/profile',
      {
        method: 'PUT',
        body: JSON.stringify(allowedPatch),
      },
      token
    );
  },

  uploadMedia(
    token: string,
    target: 'casual_photo' | 'formal_photo' | 'cv_pdf',
    file: File
  ): Promise<{ target: string; url: string; profile: Profile }> {
    const formData = new FormData();
    formData.append('target', target);
    formData.append('file', file);
    return requestJson(
      '/api/v1/admin/upload/media',
      {
        method: 'POST',
        body: formData,
      },
      token
    );
  },

  createRoleHighlight(
    token: string,
    payload: Omit<AboutRoleHighlight, 'id' | 'profile_id' | 'created_at'>
  ): Promise<{ roleHighlight: AboutRoleHighlight }> {
    return requestJson(
      '/api/v1/admin/role-highlights',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },

  updateRoleHighlight(
    token: string,
    id: string,
    patch: Partial<AboutRoleHighlight>
  ): Promise<{ roleHighlight: AboutRoleHighlight }> {
    return requestJson(
      `/api/v1/admin/role-highlights/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(patch) },
      token
    );
  },

  deleteRoleHighlight(token: string, id: string): Promise<{ deleted: boolean }> {
    return requestJson(
      `/api/v1/admin/role-highlights/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    );
  },

  createSkillCategory(
    token: string,
    payload: Omit<SkillCategory, 'id' | 'profile_id' | 'created_at' | 'skills'> & {
      skillNames: string[];
    }
  ): Promise<{ category: SkillCategory }> {
    return requestJson(
      '/api/v1/admin/skills',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },

  updateSkillCategory(
    token: string,
    id: string,
    patch: Partial<Omit<SkillCategory, 'skills'>> & { skillNames?: string[] }
  ): Promise<{ category: SkillCategory }> {
    return requestJson(
      `/api/v1/admin/skills/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(patch) },
      token
    );
  },

  deleteSkillCategory(token: string, id: string): Promise<{ deleted: boolean }> {
    return requestJson(
      `/api/v1/admin/skills/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    );
  },

  createExperience(
    token: string,
    payload: Omit<WorkExperience, 'id' | 'profile_id' | 'created_at'>
  ): Promise<{ experience: WorkExperience }> {
    return requestJson(
      '/api/v1/admin/experiences',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },

  updateExperience(
    token: string,
    id: string,
    patch: Partial<WorkExperience>
  ): Promise<{ experience: WorkExperience }> {
    return requestJson(
      `/api/v1/admin/experiences/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(patch) },
      token
    );
  },

  deleteExperience(token: string, id: string): Promise<{ deleted: boolean }> {
    return requestJson(
      `/api/v1/admin/experiences/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    );
  },

  createProject(
    token: string,
    payload: Omit<
      Project,
      'id' | 'profile_id' | 'created_at' | 'updated_at' | 'cover_image_path' | 'gallery_images'
    > & { coverFile?: File; fallbackCoverPath?: string; galleryFiles?: File[] }
  ): Promise<{ project: Project }> {
    const formData = new FormData();
    formData.append('category_tag', payload.category_tag);
    formData.append('title', payload.title);
    formData.append('description_id', payload.description_id);
    formData.append('description_en', payload.description_en);
    formData.append('tech_stack', JSON.stringify(payload.tech_stack));
    formData.append('live_demo_url', payload.live_demo_url || '');
    formData.append('repo_url', payload.repo_url || '');
    formData.append('is_published', String(payload.is_published));
    formData.append('display_order', String(payload.display_order));
    if (payload.coverFile) {
      formData.append('cover', payload.coverFile);
    } else if (payload.fallbackCoverPath) {
      formData.append('fallback_cover_path', payload.fallbackCoverPath);
    }
    if (payload.galleryFiles && payload.galleryFiles.length > 0) {
      for (const gf of payload.galleryFiles) {
        formData.append('gallery', gf);
      }
    }

    return requestJson(
      '/api/v1/admin/projects',
      { method: 'POST', body: formData },
      token
    );
  },

  updateProject(
    token: string,
    id: string,
    patch: Partial<Project> & { coverFile?: File; galleryFiles?: File[] }
  ): Promise<{ project: Project }> {
    const formData = new FormData();
    if (patch.category_tag !== undefined) formData.append('category_tag', patch.category_tag);
    if (patch.title !== undefined) formData.append('title', patch.title);
    if (patch.description_id !== undefined) formData.append('description_id', patch.description_id);
    if (patch.description_en !== undefined) formData.append('description_en', patch.description_en);
    if (patch.tech_stack !== undefined) {
      formData.append('tech_stack', JSON.stringify(patch.tech_stack));
    }
    if (patch.live_demo_url !== undefined) formData.append('live_demo_url', patch.live_demo_url);
    if (patch.repo_url !== undefined) formData.append('repo_url', patch.repo_url);
    if (patch.is_published !== undefined) {
      formData.append('is_published', String(patch.is_published));
    }
    if (patch.display_order !== undefined) {
      formData.append('display_order', String(patch.display_order));
    }
    if (patch.coverFile) {
      formData.append('cover', patch.coverFile);
    }
    if (patch.gallery_images !== undefined) {
      formData.append('existing_gallery_images', JSON.stringify(patch.gallery_images));
    }
    if (patch.galleryFiles && patch.galleryFiles.length > 0) {
      for (const gf of patch.galleryFiles) {
        formData.append('gallery', gf);
      }
    }

    return requestJson(
      `/api/v1/admin/projects/${encodeURIComponent(id)}`,
      { method: 'PUT', body: formData },
      token
    );
  },

  deleteProject(token: string, id: string): Promise<{ deleted: boolean }> {
    return requestJson(
      `/api/v1/admin/projects/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    );
  },

  createCertificate(
    token: string,
    payload: Omit<Certificate, 'id' | 'profile_id' | 'created_at' | 'updated_at' | 'image_path'> & {
      imageFile?: File;
    }
  ): Promise<{ certificate: Certificate }> {
    const formData = new FormData();
    formData.append('title', payload.title);
    formData.append('issuer', payload.issuer);
    formData.append('issue_year', payload.issue_year);
    formData.append('expiry_year', payload.expiry_year || '');
    formData.append('score', payload.score || '');
    formData.append('show_image', String(payload.show_image));
    formData.append('display_order', String(payload.display_order));
    if (payload.imageFile) {
      formData.append('image', payload.imageFile);
    }

    return requestJson(
      '/api/v1/admin/certificates',
      { method: 'POST', body: formData },
      token
    );
  },

  updateCertificate(
    token: string,
    id: string,
    patch: Partial<Certificate> & { imageFile?: File; removeImage?: boolean }
  ): Promise<{ certificate: Certificate }> {
    const formData = new FormData();
    if (patch.title !== undefined) formData.append('title', patch.title);
    if (patch.issuer !== undefined) formData.append('issuer', patch.issuer);
    if (patch.issue_year !== undefined) formData.append('issue_year', patch.issue_year);
    if (patch.expiry_year !== undefined) formData.append('expiry_year', patch.expiry_year);
    if (patch.score !== undefined) formData.append('score', patch.score);
    if (patch.show_image !== undefined) formData.append('show_image', String(patch.show_image));
    if (patch.display_order !== undefined) {
      formData.append('display_order', String(patch.display_order));
    }
    if (patch.imageFile) {
      formData.append('image', patch.imageFile);
    }
    if (patch.removeImage) {
      formData.append('remove_image', 'true');
    }

    return requestJson(
      `/api/v1/admin/certificates/${encodeURIComponent(id)}`,
      { method: 'PUT', body: formData },
      token
    );
  },

  deleteCertificate(token: string, id: string): Promise<{ deleted: boolean }> {
    return requestJson(
      `/api/v1/admin/certificates/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    );
  },

  getMessages(token: string): Promise<{ messages: ContactMessage[] }> {
    return requestJson('/api/v1/admin/messages', {}, token);
  },

  markMessageRead(
    token: string,
    id: string,
    isRead: boolean
  ): Promise<{ message: ContactMessage }> {
    return requestJson(
      `/api/v1/admin/messages/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify({ is_read: isRead }) },
      token
    );
  },

  deleteMessage(token: string, id: string): Promise<{ deleted: boolean }> {
    return requestJson(
      `/api/v1/admin/messages/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    );
  },

  resetDemo(
    token: string
  ): Promise<{ portfolio: BackendPortfolioPayload; messages: ContactMessage[] }> {
    return requestJson('/api/v1/admin/reset', { method: 'POST' }, token);
  },
};
