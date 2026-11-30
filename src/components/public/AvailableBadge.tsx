import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { Profile } from '../../types/portfolio';

interface AvailableBadgeProps {
  profile: Profile;
}

export const AvailableBadge: React.FC<AvailableBadgeProps> = ({ profile }) => {
  const { i18n } = useTranslation();
  const label = i18n.language === 'en' ? profile.available_label_en : profile.available_label_id;

  const scrollToContact = () => {
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <AnimatePresence>
      {profile.is_available_for_work && (
        <motion.button
          key="available-badge"
          type="button"
          onClick={scrollToContact}
          initial={{ opacity: 0, y: 18, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.92 }}
          transition={{ duration: 0.25 }}
          className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2.5 rounded-full border border-emerald-500/40 bg-slate-950/85 px-4 py-2.5 font-mono text-xs font-semibold text-slate-100 shadow-[0_10px_35px_rgba(0,0,0,0.6)] backdrop-blur-xl transition hover:border-emerald-400 hover:bg-slate-900 sm:bottom-6 sm:right-6"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
          </span>
          <span>{label || 'Available for Work'}</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
};
