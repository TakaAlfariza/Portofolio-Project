import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Download, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AboutRoleHighlight, Profile } from '../../types/portfolio';
import { renderDynamicIcon } from '../../utils/iconRegistry';
import { ResolvedImage } from '../common/ResolvedImage';

interface AboutSectionProps {
  profile: Profile;
  roleHighlights: AboutRoleHighlight[];
  onDownloadCv: () => Promise<void>;
}

function formatActiveRoles(badges: string[]): string {
  if (badges.length === 0) return 'IT Professional';
  if (badges.length === 1) return badges[0];
  if (badges.length === 2) return `${badges[0]} & ${badges[1]}`;
  return badges.join(' • ');
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  profile,
  roleHighlights,
  onDownloadCv,
}) => {
  const { t, i18n } = useTranslation();
  const [downloading, setDownloading] = useState(false);

  const isEn = i18n.language === 'en';
  const bioText = isEn ? profile.about_bio_en : profile.about_bio_id;

  const handleCvClick = async () => {
    setDownloading(true);
    try {
      await onDownloadCv();
    } finally {
      window.setTimeout(() => setDownloading(false), 600);
    }
  };

  return (
    <section id="about" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl border border-slate-800/90 bg-gradient-to-br from-[#0e1524] via-[#0c1220] to-[#0a0f1a] p-6 shadow-[0_20px_70px_rgba(0,0,0,0.45)] sm:p-10 lg:p-12"
        >
          {/* Subtle corner accent glow */}
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-[90px]" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-sky-500/10 blur-[90px]" />

          {/* 2-Column Layout: Left Content, Right Formal Photo */}
          <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column */}
            <div className="space-y-6 lg:col-span-7">
              {/* Dynamic Role Badge */}
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 font-mono text-xs font-semibold text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>{formatActiveRoles(profile.active_role_badges)}</span>
              </div>

              {/* Sub-headline & Headline */}
              <div className="space-y-2">
                <p className="font-mono text-sm font-medium text-sky-400">
                  {t('about.subheadline')}
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                  {t('about.headlinePrefix')}{' '}
                  <span className="bg-gradient-to-r from-emerald-400 to-sky-400 bg-clip-text text-transparent">
                    {profile.full_name}
                  </span>
                </h2>
              </div>

              {/* Bilingual Bio */}
              <p className="text-base leading-relaxed text-slate-300 sm:text-[17px]">
                {bioText}
              </p>

              {/* Dynamic Role & Tech Stack Highlight Boxes */}
              {roleHighlights.length > 0 && (
                <div className="space-y-3 pt-1">
                  <p className="font-mono text-xs uppercase tracking-wider text-slate-400">
                    {t('about.roleHighlightsTitle')}
                  </p>
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {roleHighlights.map((item) => (
                      <div
                        key={item.id}
                        className="group rounded-2xl border border-slate-800 bg-slate-900/65 p-4 transition hover:border-emerald-500/40 hover:bg-slate-900"
                      >
                        <div className="mb-3 flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400 transition group-hover:scale-105">
                            {renderDynamicIcon(item.icon_name, 'h-4 w-4')}
                          </div>
                          <h3 className="font-display text-sm font-bold text-slate-100 sm:text-base">
                            {item.role_title}
                          </h3>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {item.tech_tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md border border-slate-700/80 bg-slate-950/70 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Formal Photo */}
            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <div className="relative w-full max-w-sm">
                {/* Technical corner brackets */}
                <div className="pointer-events-none absolute -left-2 -top-2 h-8 w-8 rounded-tl-2xl border-l-2 border-t-2 border-emerald-400/70" />
                <div className="pointer-events-none absolute -bottom-2 -right-2 h-8 w-8 rounded-br-2xl border-b-2 border-r-2 border-sky-400/70" />

                <div className="overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900/90 shadow-2xl">
                  <div className="aspect-[3/4] w-full overflow-hidden">
                    <ResolvedImage
                      srcPath={profile.formal_photo_path}
                      fallbackPath="/assets/formal-about.svg"
                      alt={`${profile.full_name} — ${t('about.formalPhotoLabel')}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom of Card: Download CV */}
          <div className="relative mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-800/80 pt-7 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900 text-sky-400">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-slate-200">
                  {profile.cv_file_name || 'Guruh-Fillah-Alfariza-CV.pdf'}
                </p>
                <p className="font-mono text-xs text-slate-400">{t('about.cvReadyHint')}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCvClick}
              disabled={downloading}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-sky-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-[0_8px_28px_rgba(16,185,129,0.25)] transition hover:brightness-110 disabled:opacity-75 sm:w-auto"
            >
              {downloading ? (
                <>
                  <CheckCircle2 className="h-4 w-4 animate-pulse" />
                  <span>{t('about.downloadingCv')}</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>{t('about.downloadCv')}</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
