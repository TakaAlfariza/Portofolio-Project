import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FastForward, Terminal } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface TerminalPreloaderProps {
  isOpen: boolean;
  onComplete: () => void;
}

const BOOT_LINES = [
  { text: '$ ./sys-boot --profile="alfariza" --mode=interactive', delay: 80, type: 'cmd' },
  { text: '[OK] Mounting React 18 + TypeScript UI runtime...', delay: 360, type: 'ok' },
  { text: '[OK] Loading bilingual localization engine (ID | EN)...', delay: 680, type: 'ok' },
  { text: '[OK] Initializing modules: WebDev // ITSupport // Data // QA', delay: 1020, type: 'ok' },
  { text: '[OK] Hydrating portfolio assets & CMS state...', delay: 1380, type: 'ok' },
  { text: '> Interface ready. Rendering ALFARIZA workspace...', delay: 1740, type: 'ready' },
] as const;

export const TerminalPreloader: React.FC<TerminalPreloaderProps> = ({ isOpen, onComplete }) => {
  const { t } = useTranslation();
  const [visibleLines, setVisibleLines] = useState<number>(0);
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    if (!isOpen) return;

    setVisibleLines(0);
    setProgress(0);

    const lineTimers = BOOT_LINES.map((line, index) =>
      window.setTimeout(() => {
        setVisibleLines(index + 1);
      }, line.delay)
    );

    const startTime = performance.now();
    const totalDuration = 2150;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, Math.round((elapsed / totalDuration) * 100));
      setProgress(pct);
      if (elapsed < totalDuration) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    const finishTimer = window.setTimeout(() => {
      onComplete();
    }, 2400);

    return () => {
      lineTimers.forEach(clearTimeout);
      cancelAnimationFrame(rafId);
      clearTimeout(finishTimer);
    };
  }, [isOpen, onComplete]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="terminal-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02, transition: { duration: 0.45, ease: 'easeInOut' } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090d16] bg-tech-grid px-4"
        >
          {/* Ambient radial glow */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[110px]" />
            <div className="absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-sky-500/10 blur-[110px]" />
          </div>

          {/* Skip Button (Top Right) */}
          <button
            type="button"
            onClick={onComplete}
            className="fixed right-5 top-5 z-10 inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/80 px-4 py-2 font-mono text-xs font-medium text-slate-200 backdrop-blur-md transition hover:border-emerald-500/60 hover:bg-emerald-500/10 hover:text-emerald-300 sm:right-8 sm:top-8"
          >
            <span>{t('preloader.skip')}</span>
            <FastForward className="h-3.5 w-3.5" />
          </button>

          {/* Terminal Window */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-800 bg-[#0b111e]/95 shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl"
          >
            {/* Window Title Bar */}
            <div className="flex items-center justify-between border-b border-slate-800/90 bg-slate-900/80 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-500/85" />
                <span className="h-3 w-3 rounded-full bg-amber-400/85" />
                <span className="h-3 w-3 rounded-full bg-emerald-500/85" />
              </div>
              <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
                <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                <span>alfariza@sys-boot:~</span>
              </div>
              <span className="font-mono text-[11px] text-emerald-400/80">v3.1</span>
            </div>

            {/* Boot Output Lines */}
            <div className="min-h-[220px] space-y-2.5 p-5 font-mono text-xs sm:p-6 sm:text-sm">
              {BOOT_LINES.slice(0, visibleLines).map((line, idx) => (
                <motion.div
                  key={line.text}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                  className="leading-relaxed"
                >
                  {line.type === 'cmd' && (
                    <span className="text-sky-300">{line.text}</span>
                  )}
                  {line.type === 'ok' && (
                    <span>
                      <span className="font-semibold text-emerald-400">[OK]</span>{' '}
                      <span className="text-slate-300">{line.text.replace('[OK] ', '')}</span>
                    </span>
                  )}
                  {line.type === 'ready' && (
                    <span className="font-medium text-emerald-300">
                      {line.text}
                      {idx === visibleLines - 1 && (
                        <span className="ml-1 inline-block h-4 w-2 animate-pulse bg-emerald-400 align-middle" />
                      )}
                    </span>
                  )}
                </motion.div>
              ))}
              {visibleLines < BOOT_LINES.length && (
                <span className="inline-block h-4 w-2 animate-pulse bg-emerald-400" />
              )}
            </div>

            {/* Progress Bar Footer */}
            <div className="border-t border-slate-800/80 bg-slate-900/50 px-5 py-4 sm:px-6">
              <div className="mb-2 flex items-center justify-between font-mono text-xs">
                <span className="text-slate-400">
                  {progress >= 100 ? t('preloader.bootComplete') : t('preloader.initializing')}
                </span>
                <span className="font-semibold text-emerald-400">{progress}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-400 transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
