import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, X } from 'lucide-react';

export interface ConfirmRequest {
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'emerald' | 'amber' | 'rose';
  onConfirm: () => Promise<void> | void;
}

interface ActionConfirmModalProps {
  request: ConfirmRequest | null;
  onClose: () => void;
}

export const ActionConfirmModal: React.FC<ActionConfirmModalProps> = ({ request, onClose }) => {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!request) {
      setLoading(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [request, loading, onClose]);

  if (!request) return null;

  const variant = request.variant || 'emerald';
  const iconBoxStyle =
    variant === 'rose'
      ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
      : variant === 'amber'
        ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
        : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';

  const confirmBtnStyle =
    variant === 'rose'
      ? 'border-rose-500/60 bg-rose-500/20 text-rose-200 hover:bg-rose-500/30'
      : variant === 'amber'
        ? 'border-amber-500/60 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
        : 'bg-gradient-to-r from-emerald-500 to-sky-400 text-slate-950 border-transparent hover:brightness-110';

  const handleConfirmClick = async () => {
    setLoading(true);
    try {
      await request.onConfirm();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="action-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div className="relative w-full max-w-md rounded-2xl border border-slate-700 bg-[#0d1424] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
        <button
          type="button"
          aria-label="Tutup"
          disabled={loading}
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 transition hover:text-white disabled:opacity-40"
        >
          <X className="h-5 w-5" />
        </button>

        <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl border ${iconBoxStyle}`}>
          {variant === 'rose' || variant === 'amber' ? (
            <AlertTriangle className="h-6 w-6" />
          ) : (
            <HelpCircle className="h-6 w-6" />
          )}
        </div>

        <h2 id="action-confirm-title" className="mb-2 font-display text-lg font-bold text-white">
          {request.title}
        </h2>
        <p className="mb-6 text-sm leading-relaxed text-slate-300">{request.description}</p>

        <div className="flex gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-700 disabled:opacity-40"
          >
            {request.cancelText || 'Batal'}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleConfirmClick()}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition disabled:opacity-50 ${confirmBtnStyle}`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{loading ? 'Memproses...' : request.confirmText || 'Ya, Lanjutkan'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
