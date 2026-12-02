import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { SkillCategory } from '../../types/portfolio';
import { ACCENT_STYLE_MAP, renderDynamicIcon } from '../../utils/iconRegistry';

interface SkillsSectionProps {
  skillCategories: SkillCategory[];
}

export const SkillsSection: React.FC<SkillsSectionProps> = ({ skillCategories }) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === 'en';

  return (
    <section id="skills" className="relative py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mb-9 max-w-2xl space-y-2.5"
        >
          <p className="font-mono text-sm font-medium text-emerald-400">
            {t('skills.eyebrow')}
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {t('skills.title')}
          </h2>
          <p className="text-base text-slate-400">{t('skills.subtitle')}</p>
        </motion.div>

        {/* Grid: 4 columns on desktop, 2 on tablet, 1 on mobile */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {skillCategories.map((category, index) => {
            const accent = ACCENT_STYLE_MAP[category.accent_color] || ACCENT_STYLE_MAP.emerald;
            const categoryTitle = isEn ? category.category_name_en : category.category_name_id;
            const orderedSkills = [...category.skills].sort(
              (a, b) => a.display_order - b.display_order
            );

            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className={`group relative overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0e1523]/90 p-5 transition duration-300 ${accent.borderHover} hover:-translate-y-0.5 hover:shadow-[0_14px_40px_rgba(0,0,0,0.4)]`}
              >
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accent.glow} opacity-0 transition duration-300 group-hover:opacity-100`}
                />

                <div className="relative mb-4 flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${accent.iconBg}`}
                    >
                      {renderDynamicIcon(category.icon_name, 'h-4 w-4')}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-base font-bold text-slate-100">
                        {categoryTitle}
                      </h3>
                      <span className="font-mono text-[11px] text-slate-400">
                        {t('skills.itemsCount', { count: orderedSkills.length })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="relative flex flex-wrap gap-1.5">
                  {orderedSkills.map((skill) => (
                    <span
                      key={skill.id}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 font-mono text-[11px] font-medium transition ${accent.badge}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} />
                      {skill.skill_name}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
