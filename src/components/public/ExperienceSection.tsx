import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Calendar, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { WorkExperience } from '../../types/portfolio';

interface ExperienceSectionProps {
  experiences: WorkExperience[];
}

type FilterMode = 'all' | 'work' | 'organization';

export const ExperienceSection: React.FC<ExperienceSectionProps> = ({ experiences }) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === 'en';
  const [filter, setFilter] = useState<FilterMode>('all');

  const filteredExperiences = experiences.filter((exp) => {
    const type = exp.experience_type === 'organization' ? 'organization' : 'work';
    if (filter === 'all') return true;
    return type === filter;
  });

  const filterButtons: { id: FilterMode; label: string }[] = [
    { id: 'all', label: t('experience.filterAll') },
    { id: 'work', label: t('experience.filterWork') },
    { id: 'organization', label: t('experience.filterOrg') },
  ];

  return (
    <section id="experience" className="relative py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mb-7 flex flex-col justify-between gap-5 md:flex-row md:items-end"
        >
          <div className="max-w-2xl space-y-3">
            <p className="font-mono text-sm font-medium text-sky-400">
              {t('experience.eyebrow')}
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t('experience.title')}
            </h2>
            <p className="text-base text-slate-400">{t('experience.subtitle')}</p>
          </div>

          {/* Filter Tabs: All | Work Experience | Organization */}
          <div
            role="tablist"
            aria-label="Filter pengalaman"
            className="inline-flex w-fit shrink-0 flex-wrap gap-1.5 rounded-2xl border border-slate-800 bg-slate-900/75 p-1.5"
          >
            {filterButtons.map((btn) => {
              const active = filter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(btn.id)}
                  className={`rounded-xl px-3.5 py-1.5 font-mono text-xs font-semibold transition ${
                    active
                      ? 'bg-gradient-to-r from-emerald-500 to-sky-400 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {filteredExperiences.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 py-14 text-center text-sm text-slate-400">
            {t('experience.emptyFiltered')}
          </div>
        ) : (
          /* Chronological Vertical Timeline */
          <div className="relative pl-7 sm:pl-10">
            {/* Vertical Spine */}
            <div className="absolute bottom-2 left-2.5 top-2 w-px bg-gradient-to-b from-emerald-500/80 via-sky-500/40 to-slate-800 sm:left-3.5" />

            <div className="space-y-6">
              {filteredExperiences.map((exp, index) => {
                const isLatest = index === 0;
                const isOrg = exp.experience_type === 'organization';
                const period = isEn ? exp.period_label_en : exp.period_label_id;
                const description = isEn ? exp.description_en : exp.description_id;
                const points = isEn
                  ? exp.role_points_en && exp.role_points_en.length > 0
                    ? exp.role_points_en
                    : exp.role_points_id || []
                  : exp.role_points_id && exp.role_points_id.length > 0
                    ? exp.role_points_id
                    : exp.role_points_en || [];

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
                        <span
                          className={`relative inline-flex h-3 w-3 rounded-full border-2 border-[#090d16] ${
                            isOrg ? 'bg-violet-400/90' : 'bg-sky-400/85'
                          }`}
                        />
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
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                                isOrg
                                  ? 'border-violet-500/35 bg-violet-500/15 text-violet-300'
                                  : 'border-sky-500/35 bg-sky-500/15 text-sky-300'
                              }`}
                            >
                              {isOrg ? (
                                <Users className="h-3 w-3" />
                              ) : (
                                <Briefcase className="h-3 w-3" />
                              )}
                              <span>
                                {isOrg ? t('experience.typeOrg') : t('experience.typeWork')}
                              </span>
                            </span>
                            {isLatest && (
                              <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
                                {t('experience.latest')}
                              </span>
                            )}
                          </div>

                          <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                            {exp.position_title}
                          </h3>

                          <div className="flex items-center gap-2 text-sm font-medium text-sky-300">
                            {isOrg ? (
                              <Users className="h-4 w-4 shrink-0 text-violet-400" />
                            ) : (
                              <Briefcase className="h-4 w-4 shrink-0 text-sky-400" />
                            )}
                            <span>{exp.company_name}</span>
                          </div>
                        </div>

                        <div className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/90 px-3 py-1 font-mono text-xs text-slate-300">
                          <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                          <span>{period}</span>
                        </div>
                      </div>

                      {/* Short Summary Description */}
                      <p className="text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                        {description}
                      </p>

                      {/* Detailed Role Bullet Points */}
                      {points.length > 0 && (
                        <div className="mt-4 rounded-xl border border-slate-800/80 bg-slate-950/55 p-4">
                          <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            {t('experience.rolePointsTitle')}
                          </p>
                          <ul className="space-y-1.5">
                            {points.map((pt, ptIdx) => (
                              <li
                                key={ptIdx}
                                className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-300 sm:text-sm"
                              >
                                <span
                                  aria-hidden="true"
                                  className={`mt-0.5 shrink-0 font-mono font-bold ${
                                    isOrg ? 'text-violet-400' : 'text-emerald-400'
                                  }`}
                                >
                                  ▸
                                </span>
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
