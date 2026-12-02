import React, { useEffect, useState } from 'react';
import { ExternalLink, FileText, Loader2 } from 'lucide-react';
import { useResolvedMedia } from '../../hooks/useResolvedMedia';
import { renderPdfAllPagesToDataUrls } from '../../utils/pdfRenderer';

interface PdfLightboxViewerProps {
  srcPath: string;
  title: string;
}

export const PdfLightboxViewer: React.FC<PdfLightboxViewerProps> = ({ srcPath, title }) => {
  const resolvedSrc = useResolvedMedia(srcPath, '');
  const [pages, setPages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    if (!resolvedSrc) return;
    setLoading(true);
    setFailed(false);

    renderPdfAllPagesToDataUrls(resolvedSrc, 1.8)
      .then((rendered) => {
        if (active) {
          setPages(rendered);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setFailed(true);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [resolvedSrc]);

  if (loading) {
    return (
      <div className="flex h-72 w-full flex-col items-center justify-center gap-2 bg-slate-950 text-slate-300">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-400" />
        <p className="font-mono text-xs">Merender halaman PDF...</p>
      </div>
    );
  }

  if (failed || pages.length === 0) {
    return (
      <div className="flex h-80 w-full flex-col items-center justify-center gap-3 bg-slate-950 p-6 text-center text-slate-300">
        <FileText className="h-10 w-10 text-sky-400" />
        <p className="text-sm">Pratinjau PDF tidak dapat dimuat langsung.</p>
        {resolvedSrc && (
          <a
            href={resolvedSrc}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
          >
            <ExternalLink className="h-4 w-4" />
            <span>Buka File PDF</span>
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="max-h-[72vh] w-full space-y-4 overflow-y-auto bg-slate-950 p-4">
      {pages.map((pageImg, idx) => (
        <div key={idx} className="overflow-hidden rounded-xl border border-slate-800 bg-white shadow-lg">
          <img
            src={pageImg}
            alt={`${title} - Halaman ${idx + 1}`}
            className="mx-auto w-full object-contain"
          />
          {pages.length > 1 && (
            <div className="border-t border-slate-200 bg-slate-100 px-3 py-1 text-center font-mono text-[11px] text-slate-600">
              Halaman {idx + 1} / {pages.length}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
