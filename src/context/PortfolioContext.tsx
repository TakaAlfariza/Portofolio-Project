import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_PROFILE_ID,
  SEED_CONTACT_MESSAGES,
  SEED_PORTFOLIO_DATA,
} from '../data/seedPortfolio';
import { ApiError, apiClient, getApiBase, mapBackendPortfolio } from '../services/apiClient';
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
import { clearAllMediaAssets, deleteMediaAsset, saveMediaAsset } from '../utils/mediaStorage';
import { compressImageToWebp, readPdfAsDataUrl } from '../utils/imageCompressor';
import { resolveMediaUrl } from '../hooks/useResolvedMedia';

const STORAGE_DATA_KEY = 'alfariza_portfolio_data_v1';
const STORAGE_MESSAGES_KEY = 'alfariza_contact_messages_v1';
const STORAGE_TOKEN_KEY = 'alfariza_admin_token_v1';

function loadCachedPortfolio(): PortfolioData {
  try {
    const raw = localStorage.getItem(STORAGE_DATA_KEY);
    if (!raw) return SEED_PORTFOLIO_DATA;
    const parsed = JSON.parse(raw) as PortfolioData;
    if (!Array.isArray(parsed.profile?.role_badge_options)) {
      parsed.profile.role_badge_options = [...SEED_PORTFOLIO_DATA.profile.role_badge_options];
    }
    parsed.experiences = (parsed.experiences || []).map((exp) => ({
      ...exp,
      experience_type: exp.experience_type === 'organization' ? 'organization' : 'work',
      role_points_id: Array.isArray(exp.role_points_id) ? exp.role_points_id : [],
      role_points_en: Array.isArray(exp.role_points_en) ? exp.role_points_en : [],
    }));
    parsed.projects = (parsed.projects || []).map((proj) => ({
      ...proj,
      gallery_images: Array.isArray(proj.gallery_images) ? proj.gallery_images : [],
    }));
    if (!Array.isArray(parsed.certificates)) {
      parsed.certificates = SEED_PORTFOLIO_DATA.certificates;
    }
    return parsed;
  } catch {
    return SEED_PORTFOLIO_DATA;
  }
}

function loadCachedMessages(): ContactMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_MESSAGES_KEY);
    return raw ? (JSON.parse(raw) as ContactMessage[]) : SEED_CONTACT_MESSAGES;
  } catch {
    return SEED_CONTACT_MESSAGES;
  }
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

async function cleanupIfIdbAsset(path: string | undefined): Promise<void> {
  if (path && path.startsWith('idb://')) {
    await deleteMediaAsset(path.replace('idb://', '')).catch(() => undefined);
  }
}

async function saveVisualOrPdfToIdb(file: File, prefix: string): Promise<string> {
  const isPdf =
    file.type.toLowerCase() === 'application/pdf' ||
    file.name.toLowerCase().endsWith('.pdf');
  const dataUrl = isPdf
    ? await readPdfAsDataUrl(file)
    : await compressImageToWebp(file, 1200, 0.85);
  const uniqueKey = `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  return saveMediaAsset(uniqueKey, dataUrl);
}

interface PortfolioContextValue {
  portfolio: PortfolioData;
  messages: ContactMessage[];
  isAuthenticated: boolean;
  backendOnline: boolean;
  backendDriver: 'local' | 'supabase' | 'offline';
  loginAdmin: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => void;
  refreshPortfolio: () => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
  uploadProfileMedia: (target: 'casual_photo' | 'formal_photo' | 'cv_pdf', file: File) => Promise<void>;
  downloadCv: () => Promise<void>;
  createRoleHighlight: (
    payload: Omit<AboutRoleHighlight, 'id' | 'profile_id' | 'created_at'>
  ) => Promise<void>;
  updateRoleHighlight: (id: string, patch: Partial<AboutRoleHighlight>) => Promise<void>;
  deleteRoleHighlight: (id: string) => Promise<void>;
  createSkillCategory: (
    payload: Omit<SkillCategory, 'id' | 'profile_id' | 'created_at' | 'skills'> & {
      skillNames: string[];
    }
  ) => Promise<void>;
  updateSkillCategory: (
    id: string,
    patch: Partial<Omit<SkillCategory, 'skills'>> & { skillNames?: string[] }
  ) => Promise<void>;
  deleteSkillCategory: (id: string) => Promise<void>;
  createExperience: (
    payload: Omit<WorkExperience, 'id' | 'profile_id' | 'created_at'>
  ) => Promise<void>;
  updateExperience: (id: string, patch: Partial<WorkExperience>) => Promise<void>;
  deleteExperience: (id: string) => Promise<void>;
  createProject: (
    payload: Omit<
      Project,
      'id' | 'profile_id' | 'created_at' | 'updated_at' | 'cover_image_path' | 'gallery_images'
    > & {
      coverFile?: File;
      fallbackCoverPath?: string;
      galleryFiles?: File[];
    }
  ) => Promise<void>;
  updateProject: (
    id: string,
    patch: Partial<Project> & { coverFile?: File; galleryFiles?: File[] }
  ) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  createCertificate: (
    payload: Omit<Certificate, 'id' | 'profile_id' | 'created_at' | 'updated_at' | 'image_path'> & {
      imageFile?: File;
    }
  ) => Promise<void>;
  updateCertificate: (
    id: string,
    patch: Partial<Certificate> & { imageFile?: File; removeImage?: boolean }
  ) => Promise<void>;
  deleteCertificate: (id: string) => Promise<void>;
  submitContactMessage: (payload: {
    sender_name: string;
    sender_email: string;
    message_body: string;
  }) => Promise<void>;
  markMessageRead: (id: string, isRead?: boolean) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
  resetToSeedData: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [portfolio, setPortfolio] = useState<PortfolioData>(() => loadCachedPortfolio());
  const [messages, setMessages] = useState<ContactMessage[]>(() => loadCachedMessages());
  const [authToken, setAuthToken] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [backendOnline, setBackendOnline] = useState<boolean>(false);
  const [backendDriver, setBackendDriver] = useState<'local' | 'supabase' | 'offline'>('offline');

  const isAuthenticated = Boolean(authToken);

  const persistLocalPortfolio = useCallback((next: PortfolioData) => {
    setPortfolio(next);
    try {
      localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota warning
    }
  }, []);

  const persistLocalMessages = useCallback((next: ContactMessage[]) => {
    setMessages(next);
    try {
      localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota warning
    }
  }, []);

  const logoutAdmin = useCallback(() => {
    setAuthToken(null);
    try {
      localStorage.removeItem(STORAGE_TOKEN_KEY);
    } catch {
      // Ignore storage error
    }
  }, []);

  const refreshPortfolio = useCallback(async () => {
    try {
      const health = await apiClient.health();
      setBackendOnline(true);
      setBackendDriver(health.driver);

      if (authToken) {
        try {
          const [adminData, msgRes] = await Promise.all([
            apiClient.getAdminPortfolio(authToken),
            apiClient.getMessages(authToken),
          ]);
          persistLocalPortfolio(adminData);
          persistLocalMessages(msgRes.messages);
          return;
        } catch (err) {
          if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
            logoutAdmin();
          }
        }
      }

      const publicData = await apiClient.getPublicPortfolio();
      persistLocalPortfolio(publicData);
    } catch {
      setBackendOnline(false);
      setBackendDriver('offline');
    }
  }, [authToken, logoutAdmin, persistLocalMessages, persistLocalPortfolio]);

  useEffect(() => {
    void refreshPortfolio();
  }, [refreshPortfolio]);

  const handleApiError = useCallback(
    (err: unknown): never => {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        logoutAdmin();
      }
      throw err instanceof Error ? err : new Error('Request failed.');
    },
    [logoutAdmin]
  );

  const loginAdmin = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      try {
        const res = await apiClient.loginAdmin(email, password);
        setAuthToken(res.token);
        setBackendOnline(true);
        localStorage.setItem(STORAGE_TOKEN_KEY, res.token);
        const [adminData, msgRes] = await Promise.all([
          apiClient.getAdminPortfolio(res.token),
          apiClient.getMessages(res.token),
        ]);
        persistLocalPortfolio(adminData);
        persistLocalMessages(msgRes.messages);
        return { ok: true };
      } catch (err) {
        if (err instanceof ApiError) {
          return { ok: false, error: err.message };
        }
        return {
          ok: false,
          error: 'Tidak dapat terhubung ke server backend. Jalankan "npm run dev:server".',
        };
      }
    },
    [persistLocalMessages, persistLocalPortfolio]
  );

  const updateProfile = useCallback(
    async (patch: Partial<Profile>) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          const { profile } = await apiClient.updateProfile(authToken, patch);
          persistLocalPortfolio({ ...portfolio, profile });
          return;
        } catch (err) {
          handleApiError(err);
        }
      }

      persistLocalPortfolio({
        ...portfolio,
        profile: {
          ...portfolio.profile,
          ...patch,
          updated_at: new Date().toISOString(),
        },
      });
    },
    [authToken, backendOnline, handleApiError, persistLocalPortfolio, portfolio]
  );

  const uploadProfileMedia = useCallback(
    async (target: 'casual_photo' | 'formal_photo' | 'cv_pdf', file: File) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          const res = await apiClient.uploadMedia(authToken, target, file);
          persistLocalPortfolio({ ...portfolio, profile: res.profile });
          return;
        } catch (err) {
          handleApiError(err);
        }
      }

      if (target === 'cv_pdf') {
        const pdfUrl = await readPdfAsDataUrl(file);
        const savedRef = await saveMediaAsset(`cv_${Date.now()}`, pdfUrl);
        await cleanupIfIdbAsset(portfolio.profile.cv_file_path);
        await updateProfile({ cv_file_path: savedRef, cv_file_name: file.name });
        return;
      }

      const webpDataUrl = await compressImageToWebp(file, 1200, 0.85);
      const savedRef = await saveMediaAsset(`${target}_${Date.now()}`, webpDataUrl);
      if (target === 'casual_photo') {
        await cleanupIfIdbAsset(portfolio.profile.casual_photo_path);
        await updateProfile({ casual_photo_path: savedRef });
      } else {
        await cleanupIfIdbAsset(portfolio.profile.formal_photo_path);
        await updateProfile({ formal_photo_path: savedRef });
      }
    },
    [authToken, backendOnline, handleApiError, persistLocalPortfolio, portfolio, updateProfile]
  );

  const downloadCv = useCallback(async () => {
    const fileName = portfolio.profile.cv_file_name?.trim() || 'Guruh-Fillah-Alfariza-CV.pdf';
    const cvPath = portfolio.profile.cv_file_path;

    const triggerBlobDownload = (blob: Blob) => {
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    };

    try {
      // When backend is online and CV is stored on local/Supabase server storage, stream via /api/v1/cv/download
      if (backendOnline && cvPath && !cvPath.startsWith('idb://')) {
        const apiUrl = `${getApiBase()}/api/v1/cv/download`;
        const res = await fetch(apiUrl);
        if (res.ok) {
          const blob = await res.blob();
          triggerBlobDownload(blob);
          return;
        }
      }

      // Fallback: resolve local/IDB/asset URL and fetch as Blob so `download` attribute always honors exact filename
      const url = await resolveMediaUrl(cvPath, '/assets/Guruh-Fillah-Alfariza-CV.pdf');
      if (url.startsWith('data:') || url.startsWith('blob:')) {
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return;
      }

      const res = await fetch(url);
      if (res.ok) {
        const blob = await res.blob();
        triggerBlobDownload(blob);
        return;
      }

      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      const url = await resolveMediaUrl(cvPath, '/assets/Guruh-Fillah-Alfariza-CV.pdf');
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }, [backendOnline, portfolio.profile.cv_file_name, portfolio.profile.cv_file_path]);

  const createRoleHighlight = useCallback(
    async (payload: Omit<AboutRoleHighlight, 'id' | 'profile_id' | 'created_at'>) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          const { roleHighlight } = await apiClient.createRoleHighlight(authToken, payload);
          persistLocalPortfolio({
            ...portfolio,
            roleHighlights: [...portfolio.roleHighlights, roleHighlight].sort(
              (a, b) => a.display_order - b.display_order
            ),
          });
          return;
        } catch (err) {
          handleApiError(err);
        }
      }

      const item: AboutRoleHighlight = {
        ...payload,
        id: generateId('rh'),
        profile_id: DEFAULT_PROFILE_ID,
        created_at: new Date().toISOString(),
      };
      persistLocalPortfolio({
        ...portfolio,
        roleHighlights: [...portfolio.roleHighlights, item].sort(
          (a, b) => a.display_order - b.display_order
        ),
      });
    },
    [authToken, backendOnline, handleApiError, persistLocalPortfolio, portfolio]
  );

  const updateRoleHighlight = useCallback(
    async (id: string, patch: Partial<AboutRoleHighlight>) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          const { roleHighlight } = await apiClient.updateRoleHighlight(authToken, id, patch);
          persistLocalPortfolio({
            ...portfolio,
            roleHighlights: portfolio.roleHighlights
              .map((item) => (item.id === id ? roleHighlight : item))
              .sort((a, b) => a.display_order - b.display_order),
          });
          return;
        } catch (err) {
          handleApiError(err);
        }
      }

      persistLocalPortfolio({
        ...portfolio,
        roleHighlights: portfolio.roleHighlights
          .map((item) => (item.id === id ? { ...item, ...patch } : item))
          .sort((a, b) => a.display_order - b.display_order),
      });
    },
    [authToken, backendOnline, handleApiError, persistLocalPortfolio, portfolio]
  );

  const deleteRoleHighlight = useCallback(
    async (id: string) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          await apiClient.deleteRoleHighlight(authToken, id);
        } catch (err) {
          handleApiError(err);
        }
      }
      persistLocalPortfolio({
        ...portfolio,
        roleHighlights: portfolio.roleHighlights.filter((item) => item.id !== id),
      });
    },
    [authToken, backendOnline, handleApiError, persistLocalPortfolio, portfolio]
  );

  const createSkillCategory = useCallback(
    async (
      payload: Omit<SkillCategory, 'id' | 'profile_id' | 'created_at' | 'skills'> & {
        skillNames: string[];
      }
    ) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          const { category } = await apiClient.createSkillCategory(authToken, payload);
          persistLocalPortfolio({
            ...portfolio,
            skillCategories: [...portfolio.skillCategories, category].sort(
              (a, b) => a.display_order - b.display_order
            ),
          });
          return;
        } catch (err) {
          handleApiError(err);
        }
      }

      const catId = generateId('sc');
      const { skillNames, ...rest } = payload;
      const newCategory: SkillCategory = {
        ...rest,
        id: catId,
        profile_id: DEFAULT_PROFILE_ID,
        created_at: new Date().toISOString(),
        skills: skillNames
          .map((s) => s.trim())
          .filter(Boolean)
          .map((name, idx) => ({
            id: generateId('sk'),
            category_id: catId,
            skill_name: name,
            display_order: idx + 1,
          })),
      };
      persistLocalPortfolio({
        ...portfolio,
        skillCategories: [...portfolio.skillCategories, newCategory].sort(
          (a, b) => a.display_order - b.display_order
        ),
      });
    },
    [authToken, backendOnline, handleApiError, persistLocalPortfolio, portfolio]
  );

  const updateSkillCategory = useCallback(
    async (
      id: string,
      patch: Partial<Omit<SkillCategory, 'skills'>> & { skillNames?: string[] }
    ) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          const { category } = await apiClient.updateSkillCategory(authToken, id, patch);
          persistLocalPortfolio({
            ...portfolio,
            skillCategories: portfolio.skillCategories
              .map((c) => (c.id === id ? category : c))
              .sort((a, b) => a.display_order - b.display_order),
          });
          return;
        } catch (err) {
          handleApiError(err);
        }
      }

      const { skillNames, ...rest } = patch;
      persistLocalPortfolio({
        ...portfolio,
        skillCategories: portfolio.skillCategories
          .map((cat) => {
            if (cat.id !== id) return cat;
            const nextSkills =
              skillNames !== undefined
                ? skillNames
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .map((name, idx) => ({
                      id: generateId('sk'),
                      category_id: id,
                      skill_name: name,
                      display_order: idx + 1,
                    }))
                : cat.skills;
            return { ...cat, ...rest, skills: nextSkills };
          })
          .sort((a, b) => a.display_order - b.display_order),
      });
    },
    [authToken, backendOnline, handleApiError, persistLocalPortfolio, portfolio]
  );

  const deleteSkillCategory = useCallback(
    async (id: string) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          await apiClient.deleteSkillCategory(authToken, id);
        } catch (err) {
          handleApiError(err);
        }
      }
      persistLocalPortfolio({
        ...portfolio,
        skillCategories: portfolio.skillCategories.filter((cat) => cat.id !== id),
      });
    },
    [authToken, backendOnline, handleApiError, persistLocalPortfolio, portfolio]
  );

  const createExperience = useCallback(
    async (payload: Omit<WorkExperience, 'id' | 'profile_id' | 'created_at'>) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          const { experience } = await apiClient.createExperience(authToken, payload);
          persistLocalPortfolio({
            ...portfolio,
            experiences: [...portfolio.experiences, experience].sort(
              (a, b) => a.display_order - b.display_order
            ),
          });
          return;
        } catch (err) {
          handleApiError(err);
        }
      }

      const exp: WorkExperience = {
        ...payload,
        id: generateId('exp'),
        profile_id: DEFAULT_PROFILE_ID,
        created_at: new Date().toISOString(),
      };
      persistLocalPortfolio({
        ...portfolio,
        experiences: [...portfolio.experiences, exp].sort(
          (a, b) => a.display_order - b.display_order
        ),
      });
    },
    [authToken, backendOnline, handleApiError, persistLocalPortfolio, portfolio]
  );

  const updateExperience = useCallback(
    async (id: string, patch: Partial<WorkExperience>) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          const { experience } = await apiClient.updateExperience(authToken, id, patch);
          persistLocalPortfolio({
            ...portfolio,
            experiences: portfolio.experiences
              .map((exp) => (exp.id === id ? experience : exp))
              .sort((a, b) => a.display_order - b.display_order),
          });
          return;
        } catch (err) {
          handleApiError(err);
        }
      }

      persistLocalPortfolio({
        ...portfolio,
        experiences: portfolio.experiences
          .map((exp) => (exp.id === id ? { ...exp, ...patch } : exp))
          .sort((a, b) => a.display_order - b.display_order),
      });
    },
    [authToken, backendOnline, handleApiError, persistLocalPortfolio, portfolio]
  );

  const deleteExperience = useCallback(
    async (id: string) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          await apiClient.deleteExperience(authToken, id);
        } catch (err) {
          handleApiError(err);
        }
      }
      persistLocalPortfolio({
        ...portfolio,
        experiences: portfolio.experiences.filter((exp) => exp.id !== id),
      });
    },
    [authToken, backendOnline, handleApiError, persistLocalPortfolio, portfolio]
  );

  const createProject = useCallback(
    async (
      payload: Omit<
        Project,
        'id' | 'profile_id' | 'created_at' | 'updated_at' | 'cover_image_path' | 'gallery_images'
      > & { coverFile?: File; fallbackCoverPath?: string; galleryFiles?: File[] }
    ) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          const { project } = await apiClient.createProject(authToken, payload);
          persistLocalPortfolio({
            ...portfolio,
            projects: [...portfolio.projects, project].sort(
              (a, b) => a.display_order - b.display_order
            ),
          });
          return;
        } catch (err) {
          handleApiError(err);
        }
      }

      const { coverFile, fallbackCoverPath, galleryFiles, ...rest } = payload;
      let coverPath = fallbackCoverPath || '/assets/project-ecommerce.jpg';
      if (coverFile) {
        coverPath = await saveVisualOrPdfToIdb(coverFile, 'project');
      }

      const galleryPaths: string[] = [];
      if (galleryFiles && galleryFiles.length > 0) {
        for (const gf of galleryFiles) {
          galleryPaths.push(await saveVisualOrPdfToIdb(gf, 'project_gal'));
        }
      }

      const now = new Date().toISOString();
      const newProject: Project = {
        ...rest,
        id: generateId('proj'),
        profile_id: DEFAULT_PROFILE_ID,
        cover_image_path: coverPath,
        gallery_images: galleryPaths,
        created_at: now,
        updated_at: now,
      };
      persistLocalPortfolio({
        ...portfolio,
        projects: [...portfolio.projects, newProject].sort(
          (a, b) => a.display_order - b.display_order
        ),
      });
    },
    [authToken, backendOnline, handleApiError, persistLocalPortfolio, portfolio]
  );

  const updateProject = useCallback(
    async (id: string, patch: Partial<Project> & { coverFile?: File; galleryFiles?: File[] }) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          const { project } = await apiClient.updateProject(authToken, id, patch);
          persistLocalPortfolio({
            ...portfolio,
            projects: portfolio.projects
              .map((p) => (p.id === id ? project : p))
              .sort((a, b) => a.display_order - b.display_order),
          });
          return;
        } catch (err) {
          handleApiError(err);
        }
      }

      const { coverFile, galleryFiles, ...rest } = patch;
      let nextCoverPath = rest.cover_image_path;
      const existing = portfolio.projects.find((p) => p.id === id);
      if (coverFile) {
        nextCoverPath = await saveVisualOrPdfToIdb(coverFile, 'project');
        await cleanupIfIdbAsset(existing?.cover_image_path);
      }

      let nextGallery = rest.gallery_images ?? existing?.gallery_images ?? [];
      if (existing?.gallery_images && rest.gallery_images) {
        for (const oldImg of existing.gallery_images) {
          if (!rest.gallery_images.includes(oldImg)) {
            await cleanupIfIdbAsset(oldImg);
          }
        }
      }
      if (galleryFiles && galleryFiles.length > 0) {
        const added: string[] = [];
        for (const gf of galleryFiles) {
          added.push(await saveVisualOrPdfToIdb(gf, 'project_gal'));
        }
        nextGallery = [...nextGallery, ...added];
      }

      persistLocalPortfolio({
        ...portfolio,
        projects: portfolio.projects
          .map((proj) =>
            proj.id === id
              ? {
                  ...proj,
                  ...rest,
                  gallery_images: nextGallery,
                  ...(nextCoverPath ? { cover_image_path: nextCoverPath } : {}),
                  updated_at: new Date().toISOString(),
                }
              : proj
          )
          .sort((a, b) => a.display_order - b.display_order),
      });
    },
    [authToken, backendOnline, handleApiError, persistLocalPortfolio, portfolio]
  );

  const deleteProject = useCallback(
    async (id: string) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          await apiClient.deleteProject(authToken, id);
          persistLocalPortfolio({
            ...portfolio,
            projects: portfolio.projects.filter((p) => p.id !== id),
          });
          return;
        } catch (err) {
          handleApiError(err);
        }
      }

      const target = portfolio.projects.find((p) => p.id === id);
      await cleanupIfIdbAsset(target?.cover_image_path);
      if (target?.gallery_images) {
        for (const img of target.gallery_images) {
          await cleanupIfIdbAsset(img);
        }
      }
      persistLocalPortfolio({
        ...portfolio,
        projects: portfolio.projects.filter((p) => p.id !== id),
      });
    },
    [authToken, backendOnline, handleApiError, persistLocalPortfolio, portfolio]
  );

  const createCertificate = useCallback(
    async (
      payload: Omit<Certificate, 'id' | 'profile_id' | 'created_at' | 'updated_at' | 'image_path'> & {
        imageFile?: File;
      }
    ) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          const { certificate } = await apiClient.createCertificate(authToken, payload);
          persistLocalPortfolio({
            ...portfolio,
            certificates: [...portfolio.certificates, certificate].sort(
              (a, b) => a.display_order - b.display_order
            ),
          });
          return;
        } catch (err) {
          handleApiError(err);
        }
      }

      const { imageFile, ...rest } = payload;
      let imagePath = '';
      if (imageFile) {
        imagePath = await saveVisualOrPdfToIdb(imageFile, 'cert');
      }

      const now = new Date().toISOString();
      const newCert: Certificate = {
        ...rest,
        id: generateId('cert'),
        profile_id: DEFAULT_PROFILE_ID,
        image_path: imagePath,
        created_at: now,
        updated_at: now,
      };
      persistLocalPortfolio({
        ...portfolio,
        certificates: [...portfolio.certificates, newCert].sort(
          (a, b) => a.display_order - b.display_order
        ),
      });
    },
    [authToken, backendOnline, handleApiError, persistLocalPortfolio, portfolio]
  );

  const updateCertificate = useCallback(
    async (
      id: string,
      patch: Partial<Certificate> & { imageFile?: File; removeImage?: boolean }
    ) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          const { certificate } = await apiClient.updateCertificate(authToken, id, patch);
          persistLocalPortfolio({
            ...portfolio,
            certificates: portfolio.certificates
              .map((c) => (c.id === id ? certificate : c))
              .sort((a, b) => a.display_order - b.display_order),
          });
          return;
        } catch (err) {
          handleApiError(err);
        }
      }

      const { imageFile, removeImage, ...rest } = patch;
      const existing = portfolio.certificates.find((c) => c.id === id);
      let nextImagePath = existing?.image_path || '';
      if (imageFile) {
        nextImagePath = await saveVisualOrPdfToIdb(imageFile, 'cert');
        await cleanupIfIdbAsset(existing?.image_path);
      } else if (removeImage) {
        await cleanupIfIdbAsset(existing?.image_path);
        nextImagePath = '';
      }

      persistLocalPortfolio({
        ...portfolio,
        certificates: portfolio.certificates
          .map((cert) =>
            cert.id === id
              ? {
                  ...cert,
                  ...rest,
                  image_path: nextImagePath,
                  updated_at: new Date().toISOString(),
                }
              : cert
          )
          .sort((a, b) => a.display_order - b.display_order),
      });
    },
    [authToken, backendOnline, handleApiError, persistLocalPortfolio, portfolio]
  );

  const deleteCertificate = useCallback(
    async (id: string) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          await apiClient.deleteCertificate(authToken, id);
          persistLocalPortfolio({
            ...portfolio,
            certificates: portfolio.certificates.filter((c) => c.id !== id),
          });
          return;
        } catch (err) {
          handleApiError(err);
        }
      }

      const target = portfolio.certificates.find((c) => c.id === id);
      await cleanupIfIdbAsset(target?.image_path);
      persistLocalPortfolio({
        ...portfolio,
        certificates: portfolio.certificates.filter((c) => c.id !== id),
      });
    },
    [authToken, backendOnline, handleApiError, persistLocalPortfolio, portfolio]
  );

  const submitContactMessage = useCallback(
    async (payload: {
      sender_name: string;
      sender_email: string;
      message_body: string;
    }) => {
      if (backendOnline) {
        const res = await apiClient.submitContact(payload);
        persistLocalMessages([res.data, ...messages]);
        return;
      }

      const newMsg: ContactMessage = {
        id: generateId('msg'),
        profile_id: DEFAULT_PROFILE_ID,
        sender_name: payload.sender_name.trim(),
        sender_email: payload.sender_email.trim(),
        message_body: payload.message_body.trim(),
        is_read: false,
        created_at: new Date().toISOString(),
      };
      persistLocalMessages([newMsg, ...messages]);
    },
    [backendOnline, messages, persistLocalMessages]
  );

  const markMessageRead = useCallback(
    async (id: string, isRead = true) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          const { message } = await apiClient.markMessageRead(authToken, id, isRead);
          persistLocalMessages(messages.map((m) => (m.id === id ? message : m)));
          return;
        } catch (err) {
          handleApiError(err);
        }
      }
      persistLocalMessages(messages.map((m) => (m.id === id ? { ...m, is_read: isRead } : m)));
    },
    [authToken, backendOnline, handleApiError, messages, persistLocalMessages]
  );

  const deleteMessage = useCallback(
    async (id: string) => {
      if (backendOnline && authToken && authToken !== 'offline-preview-token') {
        try {
          await apiClient.deleteMessage(authToken, id);
        } catch (err) {
          handleApiError(err);
        }
      }
      persistLocalMessages(messages.filter((m) => m.id !== id));
    },
    [authToken, backendOnline, handleApiError, messages, persistLocalMessages]
  );

  const resetToSeedData = useCallback(async () => {
    if (backendOnline && authToken && authToken !== 'offline-preview-token') {
      try {
        const res = await apiClient.resetDemo(authToken);
        persistLocalPortfolio(mapBackendPortfolio(res.portfolio));
        persistLocalMessages(res.messages);
        return;
      } catch (err) {
        handleApiError(err);
      }
    }

    await clearAllMediaAssets().catch(() => undefined);
    persistLocalPortfolio(SEED_PORTFOLIO_DATA);
    persistLocalMessages(SEED_CONTACT_MESSAGES);
  }, [authToken, backendOnline, handleApiError, persistLocalMessages, persistLocalPortfolio]);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      portfolio,
      messages,
      isAuthenticated,
      backendOnline,
      backendDriver,
      loginAdmin,
      logoutAdmin,
      refreshPortfolio,
      updateProfile,
      uploadProfileMedia,
      downloadCv,
      createRoleHighlight,
      updateRoleHighlight,
      deleteRoleHighlight,
      createSkillCategory,
      updateSkillCategory,
      deleteSkillCategory,
      createExperience,
      updateExperience,
      deleteExperience,
      createProject,
      updateProject,
      deleteProject,
      createCertificate,
      updateCertificate,
      deleteCertificate,
      submitContactMessage,
      markMessageRead,
      deleteMessage,
      resetToSeedData,
    }),
    [
      portfolio,
      messages,
      isAuthenticated,
      backendOnline,
      backendDriver,
      loginAdmin,
      logoutAdmin,
      refreshPortfolio,
      updateProfile,
      uploadProfileMedia,
      downloadCv,
      createRoleHighlight,
      updateRoleHighlight,
      deleteRoleHighlight,
      createSkillCategory,
      updateSkillCategory,
      deleteSkillCategory,
      createExperience,
      updateExperience,
      deleteExperience,
      createProject,
      updateProject,
      deleteProject,
      createCertificate,
      updateCertificate,
      deleteCertificate,
      submitContactMessage,
      markMessageRead,
      deleteMessage,
      resetToSeedData,
    ]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
};

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider');
  }
  return ctx;
}
