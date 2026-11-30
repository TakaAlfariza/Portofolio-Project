import React from 'react';
import { LockKeyhole, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

interface FooterProps {
  ownerName: string;
  backendOnline: boolean;
  backendDriver: 'local' | 'supabase' | 'offline';
  onReplayBoot: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  ownerName,
  backendOnline,
  backendDriver,
  onReplayBoot,
}) => {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-slate-800/80 bg-[#070a12] pb-20 pt-8 sm:py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
        <div className="space-y-1">
          <p className="text-sm text-slate-300">
            © {new Date().getFullYear()} {t('footer.builtBy')}{' '}
            <span className="font-semibold text-white">{ownerName}</span>
          </p>
          <p className="font-mono text-[11px] text-slate-500">
            {backendOnline
              ? t('footer.backendConnected', { driver: backendDriver })
              : t('footer.previewNote')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onReplayBoot}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 font-mono text-xs text-slate-300 transition hover:border-sky-500/40 hover:text-sky-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('footer.replayPreloader')}</span>
          </button>

          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5 font-mono text-xs text-slate-300 transition hover:border-emerald-500/50 hover:text-emerald-300"
          >
            <LockKeyhole className="h-3.5 w-3.5 text-emerald-400" />
            <span>{t('footer.adminAccess')}</span>
          </Link>
        </div>
      </div>
    </footer>
  );
};
