import React, { useEffect, useState } from 'react';
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';

export const AdminLoginPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated, loginAdmin, backendOnline, backendDriver } = usePortfolio();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await loginAdmin(email, password);
      if (result.ok) {
        navigate('/admin', { replace: true });
      } else {
        setError(result.error || t('admin.invalidCredentials'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#090d16] bg-tech-grid px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-xs text-slate-400 transition hover:text-emerald-300"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t('admin.backToPortfolio')}</span>
        </Link>

        <div className="rounded-3xl border border-slate-800 bg-[#0e1523]/95 p-7 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-400">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white">
                {t('admin.loginTitle')}
              </h1>
              <p className="text-xs text-slate-400">{t('admin.loginSubtitle')}</p>
            </div>
          </div>

          {/* Auth Status Info */}
          <div className="mb-6 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs text-slate-200">
            <div className="mb-1 flex items-center gap-1.5 font-mono font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{t('admin.demoHintTitle')}</span>
            </div>
            <p className="leading-relaxed text-slate-300">{t('admin.demoHintDesc')}</p>
            <p className="mt-2 font-mono text-[11px] text-emerald-300/90">
              Status API:{' '}
              {backendOnline ? `Online (${backendDriver})` : 'Offline — jalankan npm run dev:server'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block font-mono text-xs text-slate-300"
              >
                {t('admin.email')}
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alfariza@portofolio.com"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block font-mono text-xs text-slate-300"
              >
                {t('admin.password')}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-sky-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-70"
            >
              <KeyRound className="h-4 w-4" />
              <span>{loading ? '...' : t('admin.signIn')}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
