import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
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
import { ExperiencesPanel } from '../components/admin/ExperiencesPanel';
import { MessagesInboxPanel } from '../components/admin/MessagesInboxPanel';
import { ProfileMediaPanel } from '../components/admin/ProfileMediaPanel';
import { ProjectsPanel } from '../components/admin/ProjectsPanel';
import { RoleHighlightsPanel } from '../components/admin/RoleHighlightsPanel';
import { SkillsPanel } from '../components/admin/SkillsPanel';
import { usePortfolio } from '../context/PortfolioContext';

type AdminTab = 'profile' | 'highlights' | 'skills' | 'experiences' | 'projects' | 'inbox';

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

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? '' : current));
    }, 2800);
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
    // autofocus input after render
    window.setTimeout(() => resetInputRef.current?.focus(), 50);
  };

  const handleResetFinal = async () => {
    if (resetInput.trim() !== 'RESET') return;
    setResetLoading(true);
    try {
      await resetToSeedData();
      closeResetModal();
      notify('✅ Data portofolio berhasil direset ke pengaturan awal.');
    } catch {
      notify('❌ Gagal mereset data. Coba lagi.');
      setResetLoading(false);
    }
  };

  const unreadCount = messages.filter((m) => !m.is_read).length;

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'profile', label: 'Profil & Media', icon: UserCog },
    { id: 'highlights', label: 'Role Highlights', icon: Layers },
    { id: 'skills', label: 'Technical Skills', icon: Cpu },
    { id: 'experiences', label: 'Experience', icon: Briefcase },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'inbox', label: 'Inbox Pesan', icon: Inbox, badge: unreadCount },
  ];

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
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition ${
                    active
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
        {activeTab === 'profile' && <ProfileMediaPanel onNotify={notify} />}
        {activeTab === 'highlights' && <RoleHighlightsPanel onNotify={notify} />}
        {activeTab === 'skills' && <SkillsPanel onNotify={notify} />}
        {activeTab === 'experiences' && <ExperiencesPanel onNotify={notify} />}
        {activeTab === 'projects' && <ProjectsPanel onNotify={notify} />}
        {activeTab === 'inbox' && <MessagesInboxPanel onNotify={notify} />}
      </main>

      {/* Floating Save Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-xl border border-emerald-500/50 bg-slate-950/95 px-4 py-3 text-xs font-semibold text-emerald-300 shadow-2xl backdrop-blur-md">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* ── Reset Confirmation Modal ──────────────────────────────────── */}
      {resetStep > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) closeResetModal(); }}
        >
          <div className="relative mx-4 w-full max-w-md rounded-2xl border border-slate-700 bg-[#0d1424] p-6 shadow-2xl">
            {/* Close button */}
            <button
              type="button"
              aria-label="Tutup"
              onClick={closeResetModal}
              className="absolute right-4 top-4 text-slate-500 hover:text-slate-200 transition"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Warning icon */}
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
              <AlertTriangle className="h-6 w-6" />
            </div>

            {/* ── STEP 1: First warning ── */}
            {resetStep === 1 && (
              <>
                <h2 id="reset-modal-title" className="mb-2 font-display text-lg font-bold text-white">
                  Reset Data Awal?
                </h2>
                <p className="mb-1 text-sm text-slate-300">
                  Tindakan ini akan <span className="font-semibold text-amber-300">menghapus semua perubahan</span> yang
                  telah Anda buat dan mengembalikan seluruh data portofolio ke setelan pabrik.
                </p>
                <p className="mb-6 text-sm text-slate-400">
                  Semua profil, skill, pengalaman, proyek, dan pesan yang sudah dihapus{' '}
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

            {/* ── STEP 2: Final confirmation (type RESET) ── */}
            {resetStep === 2 && (
              <>
                <h2 id="reset-modal-title" className="mb-2 font-display text-lg font-bold text-white">
                  Konfirmasi Terakhir
                </h2>
                <p className="mb-4 text-sm text-slate-300">
                  Ketik{' '}
                  <code className="rounded bg-rose-900/50 px-1.5 py-0.5 font-mono text-rose-300 text-xs">RESET</code>{' '}
                  di bawah untuk mengonfirmasi bahwa Anda benar-benar ingin mereset semua data.
                </p>
                <input
                  ref={resetInputRef}
                  type="text"
                  value={resetInput}
                  onChange={(e) => setResetInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleResetFinal(); }}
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
                    onClick={handleResetFinal}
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
