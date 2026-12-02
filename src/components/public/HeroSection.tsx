import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Profile } from '../../types/portfolio';
import { ResolvedImage } from '../common/ResolvedImage';

interface HeroSectionProps {
  profile: Profile;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ profile }) => {
  const { t } = useTranslation();

  const brandText = (profile.hero_brand_name || 'ALFARIZA').trim();
  const brandChars = Array.from(brandText);

  const marqueeItems =
    profile.marquee_roles.length > 0
      ? profile.marquee_roles
      : ['Web Developer', 'IT Support', 'Data Analyst', 'Quality Assurance'];
  const marqueeLine = marqueeItems.join(' // ') + ' // ';

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#090d16] bg-tech-grid pt-24 pb-8 sm:pt-28 sm:pb-10"
    >
      {/* Ambient Emerald & Sky Glows */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/4 top-1/4 h-[360px] w-[360px] -translate-x-1/2 rounded-full bg-emerald-500/12 blur-[130px]" />
        <div className="absolute right-1/4 top-1/3 h-[380px] w-[380px] translate-x-1/2 rounded-full bg-sky-500/12 blur-[130px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#090d16] to-transparent" />
      </div>

      {/* Top Subtle Telemetry Strip */}
      <div className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/75 px-3.5 py-1.5 font-mono text-[11px] tracking-wider text-slate-300 backdrop-blur-md sm:text-xs"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
          <span>{t('hero.sysStatus')}</span>
        </motion.div>
      </div>

      {/* Center Stage: Giant Tilted Animated IT "ALFARIZA" + Overlapping Casual Photo */}
      <div className="relative z-10 my-auto flex w-full flex-col items-center justify-center py-6 sm:py-8">
        <div className="relative flex min-h-[280px] w-full items-center justify-center sm:min-h-[360px] lg:min-h-[430px]">
          {/* Giant Diagonal Brand Typography with IT Cyber Animation (Behind Portrait, z-10) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, rotate: -7 }}
            animate={{ opacity: 1, scale: 1, rotate: -7 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 z-10 flex select-none items-center justify-center"
          >
            <div className="relative flex items-center justify-center">
              {/* Subtle IT Cyber Scanline Beam across Brand Layer */}
              <div
                aria-hidden="true"
                className="hero-scanline absolute inset-x-[-6%] top-1/2 h-[2px] bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent blur-[1px]"
              />

              {/* Animated Per-Letter IT Reveal + Holographic Shimmer */}
              <h1
                aria-label={brandText}
                className="flex items-center whitespace-nowrap font-display text-[17.5vw] font-bold uppercase leading-[0.88] tracking-[-0.05em] sm:text-[16.2vw] lg:text-[15vw]"
              >
                {brandChars.map((char, idx) => (
                  <motion.span
                    key={`${idx}-${char}`}
                    initial={{ opacity: 0, y: 26, filter: 'blur(6px)' }}
                    animate={{
                      opacity: 1,
                      y: [0, -4, 0],
                      filter: 'blur(0px)',
                    }}
                    transition={{
                      opacity: { duration: 0.45, delay: 0.08 + idx * 0.055 },
                      filter: { duration: 0.45, delay: 0.08 + idx * 0.055 },
                      y: {
                        duration: 3.4,
                        repeat: Infinity,
                        repeatType: 'mirror',
                        ease: 'easeInOut',
                        delay: 0.6 + idx * 0.14,
                      },
                    }}
                    className="hero-display-text inline-block"
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </motion.span>
                ))}
              </h1>
            </div>
          </motion.div>

          {/* Casual Profile Photo Overlapping in Front (Crisp & Undisturbed at z-20) */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.15, ease: 'easeOut' }}
            className="relative z-20 -translate-y-4 sm:-translate-y-6 md:-translate-y-8"
          >
            <div className="group relative w-40 overflow-hidden rounded-3xl border border-slate-700/70 bg-slate-900/90 shadow-[0_25px_70px_rgba(0,0,0,0.82)] sm:w-52 md:w-60 lg:w-[270px]">
              <div className="aspect-[3/4] w-full overflow-hidden">
                <ResolvedImage
                  srcPath={profile.casual_photo_path}
                  fallbackPath="/assets/casual-hero.jpg"
                  alt={profile.full_name}
                  className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                />
              </div>
              {/* Subtle Bottom Fade & Tag */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090d16]/90 via-transparent to-transparent" />
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-xl border border-slate-700/60 bg-slate-950/75 px-3 py-1.5 backdrop-blur-md">
                <span className="truncate font-mono text-[11px] font-medium text-slate-200">
                  {profile.full_name}
                </span>
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Diagonal Infinite Marquee (Pauses on Hover) */}
        <div
          className="marquee-wrapper relative z-30 mt-2 w-[112%] -rotate-3 cursor-default border-y border-emerald-500/30 bg-slate-950/85 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.55)] backdrop-blur-md sm:mt-4 sm:py-3.5"
          title={t('hero.hoverPause')}
        >
          <div className="animate-marquee-track items-center font-mono text-sm font-semibold uppercase tracking-[0.16em] text-slate-100 sm:text-base md:text-lg">
            {[0, 1, 2, 3].map((copyIdx) => (
              <span key={copyIdx} className="flex shrink-0 items-center whitespace-nowrap pr-3">
                {marqueeLine.split('//').map((segment, segIdx, arr) => (
                  <React.Fragment key={`${copyIdx}-${segIdx}`}>
                    <span className="px-2 transition-colors hover:text-emerald-300">
                      {segment.trim()}
                    </span>
                    {segIdx < arr.length - 1 && (
                      <span className="mx-1 text-emerald-400">//</span>
                    )}
                  </React.Fragment>
                ))}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Hero CTAs & Scroll Cue */}
      <div className="relative z-20 mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => scrollTo('projects')}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_25px_rgba(16,185,129,0.35)] transition hover:brightness-110"
          >
            <span>{t('hero.exploreProjects')}</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollTo('contact')}
            className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/75 px-5 py-2.5 text-sm font-semibold text-slate-200 backdrop-blur-md transition hover:border-sky-400/60 hover:text-sky-300"
          >
            <span>{t('hero.contactMe')}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => scrollTo('about')}
          className="inline-flex items-center gap-2 font-mono text-xs text-slate-400 transition hover:text-emerald-300"
        >
          <span>{t('hero.scrollDown')}</span>
          <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
        </button>
      </div>
    </section>
  );
};
