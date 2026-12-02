import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ExternalLink, Github, Images, Layers, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useResolvedMedia } from '../../hooks/useResolvedMedia';
import type { Project } from '../../types/portfolio';
import { isPdfSource } from '../../utils/pdfRenderer';
import { PdfLightboxViewer } from '../common/PdfLightboxViewer';
import { ResolvedImage } from '../common/ResolvedImage';

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({ project, onClose }) => {
  const { t, i18n } = useTranslation();
  const isEn = i18n.language === 'en';
  const [slideIdx, setSlideIdx] = useState(0);

  const slides = useMemo(() => {
    if (!project) return [];
    const list = [project.cover_image_path, ...(project.gallery_images || [])].filter(Boolean);
    return Array.from(new Set(list));
  }, [project]);

  useEffect(() => {
    setSlideIdx(0);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && slides.length > 1) {
        setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
      } else if (e.key === 'ArrowRight' && slides.length > 1) {
        setSlideIdx((prev) => (prev + 1) % slides.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose, slides.length]);

  const activeSlide = slides[slideIdx] || project?.cover_image_path || '/assets/project-ecommerce.jpg';
  const resolvedActiveSlide = useResolvedMedia(activeSlide, '');
  const isActivePdf = isPdfSource(resolvedActiveSlide) || isPdfSource(activeSlide);

  const handlePrev = () => {
    if (slides.length <= 1) return;
    setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    if (slides.length <= 1) return;
    setSlideIdx((prev) => (prev + 1) % slides.length);
  };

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
              className="absolute right-4 top-4 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-700/80 bg-slate-950/80 text-slate-200 backdrop-blur-md transition hover:border-emerald-400/60 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Highlight Image Slider */}
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-950">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide}
                  initial={{ opacity: 0.25, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0.25, x: -18 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="h-full w-full"
                >
                  {isActivePdf ? (
                    <div className="h-full w-full overflow-y-auto bg-slate-950">
                      <PdfLightboxViewer srcPath={activeSlide} title={project.title} />
                    </div>
                  ) : (
                    <ResolvedImage
                      srcPath={activeSlide}
                      fallbackPath="/assets/project-ecommerce.jpg"
                      alt={`${project.title} (${slideIdx + 1}/${Math.max(slides.length, 1)})`}
                      className="h-full w-full object-cover"
                    />
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d1422] via-transparent to-transparent" />

              {slides.length > 1 && (
                <>
                  {/* Slide Counter Pill */}
                  <div className="absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-950/80 px-3 py-1 font-mono text-xs font-semibold text-slate-200 backdrop-blur-md">
                    <Images className="h-3.5 w-3.5 text-emerald-400" />
                    <span>
                      {slideIdx + 1} / {slides.length}
                    </span>
                  </div>

                  {/* Prev / Next Controls */}
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label={t('projects.prevSlide')}
                    className="absolute left-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-700/80 bg-slate-950/80 text-white backdrop-blur-md transition hover:border-emerald-400 hover:bg-emerald-500/20"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label={t('projects.nextSlide')}
                    className="absolute right-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-700/80 bg-slate-950/80 text-white backdrop-blur-md transition hover:border-emerald-400 hover:bg-emerald-500/20"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>

                  {/* Dot Indicators */}
                  <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-slate-800 bg-slate-950/75 px-3 py-1.5 backdrop-blur-md">
                    {slides.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSlideIdx(idx)}
                        aria-label={`Slide ${idx + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          idx === slideIdx
                            ? 'w-6 bg-emerald-400'
                            : 'w-2 bg-slate-600 hover:bg-slate-400'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnail Strip (when multiple highlight images exist) */}
            {slides.length > 1 && (
              <div className="flex gap-2 overflow-x-auto border-b border-slate-800/80 bg-slate-950/50 px-6 py-3">
                {slides.map((src, idx) => (
                  <button
                    key={`${idx}-${src}`}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    className={`relative aspect-[16/10] w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      idx === slideIdx
                        ? 'border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.35)]'
                        : 'border-slate-800 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <ResolvedImage
                      srcPath={src}
                      fallbackPath="/assets/project-ecommerce.jpg"
                      alt={`Thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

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
