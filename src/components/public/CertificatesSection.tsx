import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BadgeCheck,
  Calendar,
  ChevronDown,
  ChevronUp,
  Expand,
  ExternalLink,
  FileText,
  Sparkles,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useResolvedMedia } from '../../hooks/useResolvedMedia';
import type { Certificate } from '../../types/portfolio';
import { isPdfSource } from '../../utils/pdfRenderer';
import { PdfLightboxViewer } from '../common/PdfLightboxViewer';
import { ResolvedImage } from '../common/ResolvedImage';

const MAX_VISIBLE_CERTIFICATES = 8;

interface CertificatesSectionProps {
  certificates: Certificate[];
}

export const CertificatesSection: React.FC<CertificatesSectionProps> = ({ certificates }) => {
  const { t } = useTranslation();
  const [previewCert, setPreviewCert] = useState<Certificate | null>(null);
  const [showAll, setShowAll] = useState(false);
  const resolvedPreviewSrc = useResolvedMedia(previewCert?.image_path || '', '');
  const isPreviewPdf = isPdfSource(resolvedPreviewSrc) || isPdfSource(previewCert?.image_path);

  const hasMore = certificates.length > MAX_VISIBLE_CERTIFICATES;
  const visibleCertificates = showAll
    ? certificates
    : certificates.slice(0, MAX_VISIBLE_CERTIFICATES);

  useEffect(() => {
    if (!previewCert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewCert(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewCert]);

  return (
    <section id="certificates" className="relative py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mb-8 max-w-2xl space-y-2.5"
        >
          <p className="font-mono text-sm font-medium text-sky-400">
            {t('certificates.eyebrow')}
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {t('certificates.title')}
          </h2>
          <p className="text-base text-slate-400">{t('certificates.subtitle')}</p>
        </motion.div>

        {certificates.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 py-14 text-center text-slate-400">
            <Award className="mb-3 h-8 w-8 text-slate-500" />
            <p className="text-sm">{t('certificates.noCertificates')}</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {visibleCertificates.map((cert, index) => {
              const canShowImage = Boolean(cert.image_path) && cert.show_image;
              return (
                <motion.article
                  key={cert.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  onClick={canShowImage ? () => setPreviewCert(cert) : undefined}
                  onKeyDown={
                    canShowImage
                      ? (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setPreviewCert(cert);
                          }
                        }
                      : undefined
                  }
                  role={canShowImage ? 'button' : undefined}
                  tabIndex={canShowImage ? 0 : undefined}
                  aria-label={canShowImage ? `${cert.title} — ${t('certificates.previewImage')}` : undefined}
                  className={`group flex flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0e1523]/95 transition duration-300 hover:-translate-y-1 hover:border-sky-500/45 hover:shadow-[0_14px_35px_rgba(0,0,0,0.45)] ${
                    canShowImage ? 'cursor-pointer focus:outline-none focus:ring-2 focus:ring-sky-400/60' : ''
                  }`}
                >
                  {/* Minimized Compact Thumbnail (only when image/PDF exists AND show_image is enabled) */}
                  {canShowImage && (
                    <div className="px-3.5 pt-3.5">
                      <div className="relative h-24 w-full overflow-hidden rounded-xl border border-slate-800/80 bg-slate-950">
                        <ResolvedImage
                          srcPath={cert.image_path}
                          fallbackPath="/assets/project-ecommerce.jpg"
                          alt={cert.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0e1523]/75 via-transparent to-transparent" />
                        {isPdfSource(cert.image_path) && (
                          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md border border-sky-500/40 bg-slate-950/85 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-sky-300 backdrop-blur-md">
                            <FileText className="h-2.5 w-2.5" />
                            <span>PDF</span>
                          </span>
                        )}
                        <span className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full border border-slate-700/80 bg-slate-950/80 text-slate-200 opacity-75 backdrop-blur-md transition group-hover:border-sky-400/60 group-hover:text-sky-300 group-hover:opacity-100">
                          <Expand className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Compact Certificate Details */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex min-w-0 items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-sky-300">
                          <BadgeCheck className="h-3 w-3 shrink-0 text-sky-400" />
                          <span className="truncate">{cert.issuer}</span>
                        </span>

                        {!canShowImage && (
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                            <Award className="h-3.5 w-3.5" />
                          </div>
                        )}
                      </div>

                      <h3 className="line-clamp-2 font-display text-sm font-bold leading-snug text-white transition group-hover:text-sky-300 sm:text-[15px]">
                        {cert.title}
                      </h3>
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-1.5 border-t border-slate-800/80 pt-2.5 font-mono text-[11px]">
                      <div className="inline-flex items-center gap-1 text-slate-300">
                        <Calendar className="h-3 w-3 shrink-0 text-emerald-400" />
                        <span>
                          {cert.issue_year}
                          {cert.expiry_year ? ` — ${cert.expiry_year}` : ''}
                        </span>
                      </div>

                      {cert.score && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                          <Sparkles className="h-2.5 w-2.5" />
                          <span>{cert.score}</span>
                        </span>
                      )}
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
                  className="inline-flex items-center gap-2 rounded-full border border-sky-500/40 bg-sky-500/10 px-5 py-2.5 font-mono text-xs font-semibold text-sky-300 transition hover:bg-sky-500/20"
                >
                  {showAll ? (
                    <>
                      <span>{t('certificates.showLess')}</span>
                      <ChevronUp className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      <span>{t('certificates.showAll', { count: certificates.length })}</span>
                      <ChevronDown className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Certificate Full Lightbox Modal */}
      <AnimatePresence>
        {previewCert && previewCert.image_path && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewCert(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-700 bg-[#0d1422] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                aria-label={t('projects.close')}
                className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 bg-slate-950/85 text-white transition hover:border-emerald-400"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="max-h-[75vh] w-full overflow-hidden bg-slate-950">
                {isPreviewPdf ? (
                  <PdfLightboxViewer srcPath={previewCert.image_path} title={previewCert.title} />
                ) : (
                  <ResolvedImage
                    srcPath={previewCert.image_path}
                    fallbackPath="/assets/project-ecommerce.jpg"
                    alt={previewCert.title}
                    className="h-full max-h-[75vh] w-full object-contain"
                  />
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 px-6 py-4">
                <div>
                  <h4 className="font-display text-base font-bold text-white">{previewCert.title}</h4>
                  <p className="font-mono text-xs text-sky-300">
                    {previewCert.issuer} • {previewCert.issue_year}
                    {previewCert.expiry_year ? ` — ${previewCert.expiry_year}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {previewCert.score && (
                    <span className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 font-mono text-xs font-semibold text-emerald-300">
                      {t('certificates.scoreLabel')}: {previewCert.score}
                    </span>
                  )}
                  {isPreviewPdf && resolvedPreviewSrc && (
                    <a
                      href={resolvedPreviewSrc}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1 font-mono text-xs font-semibold text-sky-300 transition hover:bg-sky-500/25"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Buka PDF</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
