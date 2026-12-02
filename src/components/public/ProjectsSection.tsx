import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, ChevronUp, FolderGit2, Images } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Project } from '../../types/portfolio';
import { ResolvedImage } from '../common/ResolvedImage';

const MAX_VISIBLE_PROJECTS = 8;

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
  const [showAll, setShowAll] = useState(false);

  const publishedProjects = projects.filter((p) => p.is_published);
  const hasMore = publishedProjects.length > MAX_VISIBLE_PROJECTS;
  const visibleProjects = showAll
    ? publishedProjects
    : publishedProjects.slice(0, MAX_VISIBLE_PROJECTS);

  return (
    <section id="projects" className="relative py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mb-9 max-w-2xl space-y-2.5"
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
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 py-14 text-center text-slate-400">
            <FolderGit2 className="mb-3 h-8 w-8 text-slate-500" />
            <p>{t('projects.noProjects')}</p>
          </div>
        ) : (
          <>
            {/* Grid: 4 columns on desktop, compact cards matching Certificate layout */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {visibleProjects.map((project, index) => {
                const description = isEn ? project.description_en : project.description_id;
                return (
                  <motion.article
                    key={project.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{ duration: 0.4, delay: (index % MAX_VISIBLE_PROJECTS) * 0.05 }}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0e1523]/95 transition duration-300 hover:-translate-y-1 hover:border-emerald-500/45 hover:shadow-[0_14px_35px_rgba(0,0,0,0.45)]"
                  >
                    {/* Compact Framed Cover Thumbnail (keeps mobile scrolling sleek) */}
                    <div className="px-3.5 pt-3.5">
                      <div className="relative h-24 w-full overflow-hidden rounded-xl border border-slate-800/80 bg-slate-950">
                        <ResolvedImage
                          srcPath={project.cover_image_path}
                          fallbackPath="/assets/project-ecommerce.jpg"
                          alt={project.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0e1523]/75 via-transparent to-transparent" />
                        <span className="absolute left-2 top-2 max-w-[72%] truncate rounded-full border border-emerald-500/35 bg-slate-950/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 backdrop-blur-md">
                          {project.category_tag}
                        </span>
                        {project.gallery_images && project.gallery_images.length > 0 && (
                          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-950/85 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-sky-300 backdrop-blur-md">
                            <Images className="h-2.5 w-2.5" />
                            <span>{1 + project.gallery_images.length}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Compact Card Body */}
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div className="space-y-1.5">
                        <h3
                          title={project.title}
                          className="truncate font-display text-sm font-bold leading-snug text-white transition group-hover:text-emerald-300 sm:text-[15px]"
                        >
                          {project.title}
                        </h3>
                        <p className="line-clamp-2 text-xs leading-relaxed text-slate-400">
                          {description}
                        </p>
                      </div>

                      <div className="mt-3.5 space-y-3">
                        {/* Compact Tech Pills */}
                        <div className="flex flex-wrap gap-1">
                          {project.tech_stack.slice(0, 3).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border border-slate-800 bg-slate-950/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-300"
                            >
                              {tech}
                            </span>
                          ))}
                          {project.tech_stack.length > 3 && (
                            <span className="rounded-md border border-slate-800 bg-slate-950/80 px-1.5 py-0.5 font-mono text-[10px] text-sky-400">
                              +{project.tech_stack.length - 3}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:border-emerald-500/60 hover:bg-emerald-500/15 hover:text-emerald-300"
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

            {hasMore && (
              <div className="mt-7 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAll((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-5 py-2.5 font-mono text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                >
                  {showAll ? (
                    <>
                      <span>{t('projects.showLess')}</span>
                      <ChevronUp className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      <span>{t('projects.showAll', { count: publishedProjects.length })}</span>
                      <ChevronDown className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
