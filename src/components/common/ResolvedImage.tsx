import React, { useEffect, useState } from 'react';
import { FileText, Loader2 } from 'lucide-react';
import { useResolvedMedia } from '../../hooks/useResolvedMedia';
import { isPdfSource, renderPdfFirstPageToDataUrl } from '../../utils/pdfRenderer';

interface ResolvedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  srcPath: string;
  fallbackPath?: string;
  isPdfHint?: boolean;
}

export const ResolvedImage: React.FC<ResolvedImageProps> = ({
  srcPath,
  fallbackPath = '',
  isPdfHint = false,
  alt = '',
  className = '',
  ...rest
}) => {
  const resolvedSrc = useResolvedMedia(srcPath, fallbackPath);
  const isPdf = isPdfHint || isPdfSource(resolvedSrc);

  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string>('');
  const [pdfLoading, setPdfLoading] = useState<boolean>(false);
  const [pdfError, setPdfError] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    if (!isPdf || !resolvedSrc) {
      setPdfPreviewUrl('');
      setPdfLoading(false);
      setPdfError(false);
      return;
    }

    setPdfLoading(true);
    setPdfError(false);
    renderPdfFirstPageToDataUrl(resolvedSrc, 1.4)
      .then((imgUrl) => {
        if (active) {
          setPdfPreviewUrl(imgUrl);
          setPdfLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setPdfError(true);
          setPdfLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isPdf, resolvedSrc]);

  if (isPdf) {
    if (pdfPreviewUrl) {
      return <img src={pdfPreviewUrl} alt={alt} className={className} {...rest} />;
    }

    return (
      <div
        className={`flex flex-col items-center justify-center gap-1.5 bg-slate-900/90 text-slate-400 ${className}`}
      >
        {pdfLoading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
            <span className="font-mono text-[10px]">Memuat PDF...</span>
          </>
        ) : pdfError ? (
          <>
            <FileText className="h-6 w-6 text-sky-400" />
            <span className="font-mono text-[10px]">Dokumen PDF</span>
          </>
        ) : null}
      </div>
    );
  }

  return <img src={resolvedSrc} alt={alt} className={className} {...rest} />;
};
