import React, { useEffect, useState } from 'react';
import {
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
              onClick={async () => {
                await resetToSeedData();
                notify('Data portofolio direset ke pengaturan awal.');
              }}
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
    </div>
  );
};
