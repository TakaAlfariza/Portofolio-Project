import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, FolderGit2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Project } from '../../types/portfolio';
import { ResolvedImage } from '../common/ResolvedImage';

interface ProjectsSectionProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  projects,
  onSelectProject,
}) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === 'en';
  const publishedProjects = projects.filter((p) => p.is_published);

  return (
    <section id="projects" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mb-12 max-w-2xl space-y-3"
        >
          <p className="font-mono text-sm font-medium text-emerald-400">
            {t('projects.eyebrow')}
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {t('projects.title')}
          </h2>
          <p className="text-base text-slate-400">{t('projects.subtitle')}</p>
        </motion.div>

        {publishedProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 py-16 text-center text-slate-400">
            <FolderGit2 className="mb-3 h-8 w-8 text-slate-500" />
            <p>{t('projects.noProjects')}</p>
          </div>
        ) : (
          /* Grid: 4 columns on desktop (lg:grid-cols-4), 2 on tablet, 1 on mobile */
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {publishedProjects.map((project, index) => {
              const description = isEn ? project.description_en : project.description_id;
              return (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.4, delay: index * 0.06 }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0e1523]/95 transition duration-300 hover:-translate-y-1 hover:border-emerald-500/45 hover:shadow-[0_18px_45px_rgba(0,0,0,0.5)]"
                >
                  {/* Cover Image */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
                    <ResolvedImage
                      srcPath={project.cover_image_path}
                      fallbackPath="/assets/project-ecommerce.jpg"
                      alt={project.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0e1523] via-transparent to-transparent opacity-70" />
                    <span className="absolute left-3 top-3 rounded-full border border-emerald-500/35 bg-slate-950/80 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-300 backdrop-blur-md">
                      {project.category_tag}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div className="space-y-2.5">
                      <h3 className="font-display text-base font-bold leading-snug text-white transition group-hover:text-emerald-300">
                        {project.title}
                      </h3>
                      <p className="line-clamp-3 text-xs leading-relaxed text-slate-400 sm:text-sm">
                        {description}
                      </p>
                    </div>

                    <div className="mt-5 space-y-4">
                      {/* Compact Tech Pills */}
                      <div className="flex flex-wrap gap-1.5">
                        {project.tech_stack.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-slate-800 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                          >
                            {tech}
                          </span>
                        ))}
                        {project.tech_stack.length > 3 && (
                          <span className="rounded-md border border-slate-800 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] text-sky-400">
                            +{project.tech_stack.length - 3}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/90 px-4 py-2.5 text-xs font-semibold text-slate-100 transition hover:border-emerald-500/60 hover:bg-emerald-500/15 hover:text-emerald-300"
                      >
                        <span>{t('projects.viewDetail')}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
