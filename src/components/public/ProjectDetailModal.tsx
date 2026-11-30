import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Github, Layers, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Project } from '../../types/portfolio';
import { ResolvedImage } from '../common/ResolvedImage';

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({ project, onClose }) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === 'en';

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <motion.div
            key="project-modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-700/80 bg-[#0d1422] shadow-[0_25px_80px_rgba(0,0,0,0.75)]"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label={t('projects.close')}
              className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-700/80 bg-slate-950/80 text-slate-200 backdrop-blur-md transition hover:border-emerald-400/60 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Large Cover Image */}
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-950">
              <ResolvedImage
                srcPath={project.cover_image_path}
                fallbackPath="/assets/project-ecommerce.jpg"
                alt={project.title}
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d1422] via-transparent to-transparent" />
            </div>

            {/* Modal Content */}
            <div className="space-y-6 p-6 sm:p-8">
              <div className="space-y-2.5">
                <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs font-semibold text-emerald-300">
                  {project.category_tag}
                </span>
                <h3
                  id="project-modal-title"
                  className="font-display text-2xl font-bold text-white sm:text-3xl"
                >
                  {project.title}
                </h3>
              </div>

              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                {isEn ? project.description_en : project.description_id}
              </p>

              {/* Tech Stack */}
              <div className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Layers className="h-3.5 w-3.5 text-sky-400" />
                  <span>{t('projects.techStack')}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {project.tech_stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-slate-700/80 bg-slate-950/80 px-3 py-1 font-mono text-xs font-medium text-sky-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Links */}
              <div className="flex flex-col gap-3 border-t border-slate-800/80 pt-5 sm:flex-row sm:items-center">
                {project.live_demo_url ? (
                  <a
                    href={project.live_demo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:brightness-110"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>{t('projects.liveDemo')}</span>
                  </a>
                ) : (
                  <span className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900/50 px-5 py-3 text-sm font-medium text-slate-500">
                    <ExternalLink className="h-4 w-4" />
                    <span>{t('projects.demoUnavailable')}</span>
                  </span>
                )}

                {project.repo_url ? (
                  <a
                    href={project.repo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-sky-400/60 hover:text-sky-300"
                  >
                    <Github className="h-4 w-4" />
                    <span>{t('projects.sourceCode')}</span>
                  </a>
                ) : (
                  <span className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900/50 px-5 py-3 text-sm font-medium text-slate-500">
                    <Github className="h-4 w-4" />
                    <span>{t('projects.repoPrivate')}</span>
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
