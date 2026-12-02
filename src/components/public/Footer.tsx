import React from 'react';
import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

interface FooterProps {
  ownerName: string;
  backendOnline: boolean;
  onReplayBoot: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  ownerName,
  backendOnline,
  onReplayBoot,
}) => {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-slate-800/80 bg-[#070a12] pb-20 pt-8 sm:py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
        <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
          <p className="text-sm text-slate-300">
            © {new Date().getFullYear()} {t('footer.builtBy')}{' '}
            <span className="font-semibold text-white">{ownerName}</span>
          </p>

          {/* Disguised System Status Indicator (Green if connected, Red if disconnected; stealth link to console) */}
          <Link
            to="/admin/login"
            title={backendOnline ? t('footer.statusOnline') : t('footer.statusOffline')}
            aria-label={backendOnline ? t('footer.statusOnline') : t('footer.statusOffline')}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-800/80 bg-slate-900/60 px-2.5 py-1 font-mono text-[10px] text-slate-400 transition hover:border-slate-700 hover:text-slate-200"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                backendOnline
                  ? 'bg-emerald-400 shadow-[0_0_8px_#10b981]'
                  : 'bg-rose-500 shadow-[0_0_8px_#f43f5e]'
              }`}
            />
            <span>{backendOnline ? 'SYS.OK' : 'SYS.ERR'}</span>
          </Link>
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
        </div>
      </div>
    </footer>
  );
};
