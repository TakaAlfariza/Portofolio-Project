import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Github,
  Instagram,
  Linkedin,
  Mail,
  Send,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Profile } from '../../types/portfolio';

interface ContactSectionProps {
  profile: Profile;
  onSubmitMessage: (payload: {
    sender_name: string;
    sender_email: string;
    message_body: string;
  }) => Promise<void> | void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  profile,
  onSubmitMessage,
}) => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback
      const input = document.createElement('input');
      input.value = profile.email;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!name.trim() || !emailPattern.test(email.trim()) || !message.trim()) {
      setError(t('contact.validationError'));
      return;
    }

    setSending(true);
    try {
      await onSubmitMessage({
        sender_name: name,
        sender_email: email,
        message_body: message,
      });
      setName('');
      setEmail('');
      setMessage('');
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('contact.validationError'));
    } finally {
      setSending(false);
    }
  };

  const socialChannels = [
    {
      label: 'LinkedIn',
      handle: profile.linkedin_url.replace(/^https?:\/\/(www\.)?/, ''),
      href: profile.linkedin_url,
      icon: Linkedin,
      accent: 'text-sky-400 border-sky-500/25 bg-sky-500/10',
    },
    {
      label: 'GitHub',
      handle: profile.github_url.replace(/^https?:\/\/(www\.)?/, ''),
      href: profile.github_url,
      icon: Github,
      accent: 'text-emerald-400 border-emerald-500/25 bg-emerald-500/10',
    },
    {
      label: 'Instagram',
      handle: profile.instagram_url.replace(/^https?:\/\/(www\.)?/, ''),
      href: profile.instagram_url,
      icon: Instagram,
      accent: 'text-violet-400 border-violet-500/25 bg-violet-500/10',
    },
  ].filter((c) => Boolean(c.href));

  return (
    <section id="contact" className="relative py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="mb-9 max-w-2xl space-y-2.5"
        >
          <p className="font-mono text-sm font-medium text-sky-400">
            {t('contact.eyebrow')}
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {t('contact.title')}
          </h2>
          <p className="text-base text-slate-400">{t('contact.subtitle')}</p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Contact Channel Cards */}
          <div className="space-y-4 lg:col-span-5">
            <h3 className="font-mono text-xs uppercase tracking-wider text-slate-400">
              {t('contact.channelsTitle')}
            </h3>

            {/* Email Copy Card */}
            <button
              type="button"
              onClick={handleCopyEmail}
              className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#0e1523]/90 p-4 text-left transition hover:border-emerald-500/50 hover:bg-slate-900"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-400">Email</p>
                  <p className="truncate font-mono text-sm font-semibold text-slate-100">
                    {profile.email}
                  </p>
                  <p className="mt-0.5 text-xs text-emerald-400">
                    {copied ? t('contact.copied') : t('contact.clickToCopy')}
                  </p>
                </div>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-950 text-slate-300 transition group-hover:border-emerald-500/50 group-hover:text-emerald-300">
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </div>
            </button>

            {/* Social Cards: LinkedIn, GitHub, Instagram */}
            {socialChannels.map((channel) => {
              const Icon = channel.icon;
              return (
                <a
                  key={channel.label}
                  href={channel.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-[#0e1523]/90 p-4 transition hover:border-sky-500/45 hover:bg-slate-900"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${channel.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-400">{channel.label}</p>
                      <p className="truncate font-mono text-sm font-medium text-slate-200">
                        {channel.handle}
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:text-sky-400" />
                </a>
              );
            })}
          </div>

          {/* Right: Direct Message Form */}
          <div className="rounded-3xl border border-slate-800/90 bg-[#0e1523]/90 p-6 sm:p-8 lg:col-span-7">
            <div className="mb-6 space-y-1">
              <h3 className="font-display text-xl font-bold text-white">
                {t('contact.formTitle')}
              </h3>
              <p className="text-sm text-slate-400">{t('contact.formSubtitle')}</p>
            </div>

            {submitted ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-6 py-12 text-center">
                <CheckCircle2 className="mb-3 h-10 w-10 text-emerald-400" />
                <h4 className="font-display text-lg font-bold text-white">
                  {t('contact.sentTitle')}
                </h4>
                <p className="mt-1 max-w-md text-sm text-slate-300">
                  {t('contact.sentDesc')}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-5 rounded-xl border border-emerald-500/40 bg-slate-950 px-4 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                >
                  {t('contact.sendAnother')}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-1.5 block font-mono text-xs font-medium text-slate-300"
                    >
                      {t('contact.nameLabel')}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t('contact.namePlaceholder')}
                      className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-1.5 block font-mono text-xs font-medium text-slate-300"
                    >
                      {t('contact.emailLabel')}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t('contact.emailPlaceholder')}
                      className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block font-mono text-xs font-medium text-slate-300"
                  >
                    {t('contact.messageLabel')}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t('contact.messagePlaceholder')}
                    className="w-full resize-none rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-3 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50"
                  />
                </div>

                {error && (
                  <p className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-sky-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-[0_8px_25px_rgba(16,185,129,0.25)] transition hover:brightness-110 disabled:opacity-70 sm:w-auto"
                >
                  <Send className="h-4 w-4" />
                  <span>{sending ? t('contact.sending') : t('contact.sendButton')}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
