import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Briefcase,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FolderKanban,
  Inbox,
  Layers,
  LogOut,
  RotateCcw,
  Terminal,
  UserCog,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { ActionConfirmModal, type ConfirmRequest } from '../components/admin/ActionConfirmModal';
import { CertificatesPanel } from '../components/admin/CertificatesPanel';
import { ExperiencesPanel } from '../components/admin/ExperiencesPanel';
import { MessagesInboxPanel } from '../components/admin/MessagesInboxPanel';
import { ProfileMediaPanel } from '../components/admin/ProfileMediaPanel';
import { ProjectsPanel } from '../components/admin/ProjectsPanel';
import { RoleHighlightsPanel } from '../components/admin/RoleHighlightsPanel';
import { SkillsPanel } from '../components/admin/SkillsPanel';
import { usePortfolio } from '../context/PortfolioContext';

type AdminTab =
  | 'profile'
  | 'highlights'
  | 'skills'
  | 'experiences'
  | 'projects'
  | 'certificates'
  | 'inbox';

export const AdminDashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    isAuthenticated,
    logoutAdmin,
    messages,
    resetToSeedData,
    backendOnline,
    backendDriver,
  } = usePortfolio();

  const [activeTab, setActiveTab] = useState<AdminTab>('profile');
  const [toast, setToast] = useState<string>('');
  const toastTimerRef = useRef<number | null>(null);
  const [confirmRequest, setConfirmRequest] = useState<ConfirmRequest | null>(null);

  // ── Reset confirmation modal state ────────────────────────────────────────
  // step 0 = closed | step 1 = first warning | step 2 = second (type RESET)
  const [resetStep, setResetStep] = useState<0 | 1 | 2>(0);
  const [resetInput, setResetInput] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const resetInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/admin/login', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const notify = (msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToast('');
      toastTimerRef.current = null;
    }, 4500);
  };

  // ── Helpers for reset flow ────────────────────────────────────────────────
  const openResetModal = () => {
    setResetStep(1);
    setResetInput('');
  };

  const closeResetModal = () => {
    setResetStep(0);
    setResetInput('');
    setResetLoading(false);
  };

  const handleResetStep1Confirm = () => {
    setResetStep(2);
    window.setTimeout(() => resetInputRef.current?.focus(), 50);
  };

  const handleResetFinal = async () => {
    if (resetInput.trim() !== 'RESET') return;
    setResetLoading(true);
    try {
      await resetToSeedData();
      closeResetModal();
      notify('Data portofolio berhasil direset ke pengaturan awal.');
    } catch {
      notify('Gagal mereset data. Coba lagi.');
      setResetLoading(false);
    }
  };

  const unreadCount = messages.filter((m) => !m.is_read).length;

  const tabs: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
      { id: 'profile', label: 'Profil & Media', icon: UserCog },
      { id: 'highlights', label: 'Role Highlights', icon: Layers },
      { id: 'skills', label: 'Technical Skills', icon: Cpu },
      { id: 'experiences', label: 'Experience', icon: Briefcase },
      { id: 'projects', label: 'Projects', icon: FolderKanban },
      { id: 'certificates', label: 'Certificates', icon: Award },
      { id: 'inbox', label: 'Inbox Pesan', icon: Inbox, badge: unreadCount },
    ];

  const isErrorToast =
    toast.toLowerCase().includes('gagal') || toast.startsWith('❌');

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-[#090d16] bg-tech-grid-dense text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#090d16]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-400">
              <Terminal className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-white">
                {t('admin.dashboardTitle')}
              </h1>
              <p className="font-mono text-[11px] text-slate-400">
                {backendOnline
                  ? `Connected to Express API (${backendDriver})`
                  : 'Offline Preview Mode • LocalStorage'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={openResetModal}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-300 transition hover:border-amber-500/50 hover:text-amber-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('admin.resetSeed')}</span>
            </button>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
            >
              <span>{t('admin.viewSite')}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => {
                logoutAdmin();
                navigate('/admin/login', { replace: true });
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-rose-500/50 hover:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t('admin.logout')}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-7xl overflow-x-auto px-4 pb-3 sm:px-6">
          <div className="flex w-max gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition ${active
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {typeof tab.badge === 'number' && tab.badge > 0 && (
                    <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {activeTab === 'profile' && (
          <ProfileMediaPanel onNotify={notify} onConfirmAction={setConfirmRequest} />
        )}
        {activeTab === 'highlights' && (
          <RoleHighlightsPanel onNotify={notify} onConfirmAction={setConfirmRequest} />
        )}
        {activeTab === 'skills' && (
          <SkillsPanel onNotify={notify} onConfirmAction={setConfirmRequest} />
        )}
        {activeTab === 'experiences' && (
          <ExperiencesPanel onNotify={notify} onConfirmAction={setConfirmRequest} />
        )}
        {activeTab === 'projects' && (
          <ProjectsPanel onNotify={notify} onConfirmAction={setConfirmRequest} />
        )}
        {activeTab === 'certificates' && (
          <CertificatesPanel onNotify={notify} onConfirmAction={setConfirmRequest} />
        )}
        {activeTab === 'inbox' && <MessagesInboxPanel onNotify={notify} />}
      </main>

      {/* Prominent Enlarged Save / Status Notification Banner */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 top-6 z-50 flex w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 items-center justify-between gap-4 rounded-2xl border-2 px-5 py-4 backdrop-blur-xl transition-all ${isErrorToast
            ? 'border-rose-400/80 bg-[#1a0d14]/95 text-rose-100 shadow-[0_20px_60px_rgba(244,63,94,0.3)]'
            : 'border-emerald-400/80 bg-[#08161a]/95 text-emerald-100 shadow-[0_20px_60px_rgba(16,185,129,0.3)]'
            }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isErrorToast
                ? 'bg-rose-500/20 text-rose-300'
                : 'bg-emerald-500/20 text-emerald-300'
                }`}
            >
              {isErrorToast ? (
                <AlertTriangle className="h-6 w-6" />
              ) : (
                <CheckCircle2 className="h-6 w-6" />
              )}
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider opacity-80">
                {isErrorToast ? 'Peringatan' : 'Berhasil'}
              </p>
              <p className="text-sm font-bold leading-snug sm:text-base">{toast}</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Tutup notifikasi"
            onClick={() => setToast('')}
            className="rounded-lg p-1.5 opacity-70 transition hover:bg-white/10 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Save / Add / Delete Confirmation Modal */}
      <ActionConfirmModal
        request={confirmRequest}
        onClose={() => setConfirmRequest(null)}
      />

      {/* ── Reset Confirmation Modal (2-Step) ─────────────────────────── */}
      {resetStep > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeResetModal();
          }}
        >
          <div className="relative mx-4 w-full max-w-md rounded-2xl border border-slate-700 bg-[#0d1424] p-6 shadow-2xl">
            <button
              type="button"
              aria-label="Tutup"
              onClick={closeResetModal}
              className="absolute right-4 top-4 text-slate-500 transition hover:text-slate-200"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <AlertTriangle className="h-6 w-6" />
            </div>

            {resetStep === 1 && (
              <>
                <h2 id="reset-modal-title" className="mb-2 font-display text-lg font-bold text-white">
                  Reset Data Awal?
                </h2>
                <p className="mb-1 text-sm text-slate-300">
                  Tindakan ini akan{' '}
                  <span className="font-semibold text-amber-300">menghapus semua perubahan</span>{' '}
                  yang telah Anda buat dan mengembalikan seluruh data portofolio ke setelan pabrik.
                </p>
                <p className="mb-6 text-sm text-slate-400">
                  Semua profil, skill, pengalaman, proyek, sertifikat, dan pesan yang sudah dihapus{' '}
                  <span className="font-semibold text-rose-400">tidak dapat dipulihkan</span>.
                </p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={closeResetModal}
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleResetStep1Confirm}
                    className="flex-1 rounded-xl border border-amber-500/50 bg-amber-500/15 px-4 py-2.5 text-sm font-semibold text-amber-300 transition hover:bg-amber-500/25"
                  >
                    Ya, Lanjutkan →
                  </button>
                </div>
              </>
            )}

            {resetStep === 2 && (
              <>
                <h2 id="reset-modal-title" className="mb-2 font-display text-lg font-bold text-white">
                  Konfirmasi Terakhir
                </h2>
                <p className="mb-4 text-sm text-slate-300">
                  Ketik{' '}
                  <code className="rounded bg-rose-900/50 px-1.5 py-0.5 font-mono text-xs text-rose-300">
                    RESET
                  </code>{' '}
                  di bawah untuk mengonfirmasi bahwa Anda benar-benar ingin mereset semua data.
                </p>
                <input
                  ref={resetInputRef}
                  type="text"
                  value={resetInput}
                  onChange={(e) => setResetInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void handleResetFinal();
                  }}
                  placeholder="Ketik RESET"
                  className="mb-5 w-full rounded-xl border border-slate-600 bg-slate-900 px-4 py-2.5 font-mono text-sm text-white placeholder-slate-600 outline-none focus:border-rose-500/70 focus:ring-1 focus:ring-rose-500/40"
                />
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={closeResetModal}
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleResetFinal()}
                    disabled={resetInput.trim() !== 'RESET' || resetLoading}
                    className="flex-1 rounded-xl border border-rose-500/50 bg-rose-500/15 px-4 py-2.5 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/25 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {resetLoading ? 'Mereset…' : '🔄 Reset Sekarang'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
