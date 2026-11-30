import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Calendar } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { WorkExperience } from '../../types/portfolio';

interface ExperienceSectionProps {
  experiences: WorkExperience[];
}

export const ExperienceSection: React.FC<ExperienceSectionProps> = ({ experiences }) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === 'en';

  return (
    <section id="experience" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mb-12 max-w-2xl space-y-3"
        >
          <p className="font-mono text-sm font-medium text-sky-400">
            {t('experience.eyebrow')}
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {t('experience.title')}
          </h2>
          <p className="text-base text-slate-400">{t('experience.subtitle')}</p>
        </motion.div>

        {/* Chronological Vertical Timeline */}
        <div className="relative pl-7 sm:pl-10">
          {/* Vertical Spine */}
          <div className="absolute bottom-2 left-2.5 top-2 w-px bg-gradient-to-b from-emerald-500/80 via-sky-500/40 to-slate-800 sm:left-3.5" />

          <div className="space-y-8">
            {experiences.map((exp, index) => {
              const isLatest = index === 0;
              const period = isEn ? exp.period_label_en : exp.period_label_id;
              const description = isEn ? exp.description_en : exp.description_id;

              return (
                <motion.article
                  key={exp.id}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                  className="relative"
                >
                  {/* Timeline Node Dot */}
                  <div className="absolute -left-7 top-6 flex h-5 w-5 items-center justify-center sm:-left-10 sm:h-7 sm:w-7">
                    {isLatest ? (
                      <>
                        <span className="absolute inline-flex h-4 w-4 animate-ping rounded-full bg-emerald-400/60" />
                        <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-[#090d16] bg-emerald-400 shadow-[0_0_12px_#10b981]" />
                      </>
                    ) : (
                      <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-[#090d16] bg-sky-400/85" />
                    )}
                  </div>

                  {/* Experience Card */}
                  <div
                    className={`rounded-2xl border bg-[#0e1523]/90 p-6 transition hover:border-slate-700 ${
                      isLatest
                        ? 'border-emerald-500/35 shadow-[0_12px_40px_rgba(16,185,129,0.08)]'
                        : 'border-slate-800/90'
                    }`}
                  >
                    <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                            {exp.position_title}
                          </h3>
                          {isLatest && (
                            <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
                              {t('experience.latest')}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm font-medium text-sky-300">
                          <Briefcase className="h-4 w-4 shrink-0 text-sky-400" />
                          <span>{exp.company_name}</span>
                        </div>
                      </div>

                      <div className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/90 px-3 py-1 font-mono text-xs text-slate-300">
                        <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                        <span>{period}</span>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                      {description}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
