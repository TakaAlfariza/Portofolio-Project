import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Globe, Menu, Terminal, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { LanguageCode } from '../../types/portfolio';

interface NavItem {
  id: string;
  key: 'home' | 'about' | 'skills' | 'experience' | 'projects' | 'certificates' | 'contact';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', key: 'home' },
  { id: 'about', key: 'about' },
  { id: 'skills', key: 'skills' },
  { id: 'experience', key: 'experience' },
  { id: 'projects', key: 'projects' },
  { id: 'certificates', key: 'certificates' },
  { id: 'contact', key: 'contact' },
];

interface FloatingNavbarProps {
  brandName?: string;
}

export const FloatingNavbar: React.FC<FloatingNavbarProps> = ({ brandName = 'ALFARIZA' }) => {
  const { t, i18n } = useTranslation();
  const [activeSection, setActiveSection] = useState<string>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const headerRef = useRef<HTMLElement | null>(null);

  const currentLang: LanguageCode = i18n.language === 'en' ? 'en' : 'id';

  const switchLanguage = (lang: LanguageCode) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('alfariza_lang', lang);
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 180;
      let current = 'home';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollPos) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      ref={headerRef}
      className="pointer-events-none fixed inset-x-0 top-4 z-40 flex flex-col items-center px-3 sm:top-5 sm:px-4"
    >
      {/* Desktop & Mobile Floating Capsule */}
      <nav
        aria-label="Primary Navigation"
        className="pointer-events-auto flex max-w-full items-center justify-between gap-1.5 rounded-full border border-slate-700/60 bg-slate-900/75 px-3 py-2 shadow-[0_10px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:gap-2 sm:px-4"
      >
        {/* Left Brand (ALFARIZA) + "|" Divider */}
        <div className="flex shrink-0 items-center">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            className="inline-flex items-center gap-1.5 rounded-full px-1.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-white transition hover:text-emerald-300 sm:text-sm"
          >
            <Terminal className="h-3.5 w-3.5 text-emerald-400" />
            <span>{brandName || 'ALFARIZA'}</span>
          </a>
          <span
            aria-hidden="true"
            className="mx-1.5 select-none font-mono text-sm font-light text-slate-600 sm:mx-2"
          >
            |
          </span>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={t('nav.menu')}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-800/80 md:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-4 w-4 text-emerald-400" />
          ) : (
            <Menu className="h-4 w-4 text-emerald-400" />
          )}
          <span>{t('nav.menu')}</span>
        </button>

        {/* Desktop Nav Links */}
        <ul className="hidden items-center gap-0.5 md:flex lg:gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`relative inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors lg:px-3.5 lg:text-sm ${
                    isActive ? 'text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-full border border-emerald-500/35 bg-gradient-to-r from-emerald-500/20 to-sky-500/20"
                    />
                  )}
                  {t(`nav.${item.key}`)}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Right Divider */}
        <span
          aria-hidden="true"
          className="mx-1 select-none font-mono text-sm font-light text-slate-600"
        >
          |
        </span>

        {/* Language Switcher (ID | EN) */}
        <div
          role="group"
          aria-label="Language Switcher"
          className="inline-flex shrink-0 items-center rounded-full border border-slate-700/70 bg-slate-950/70 p-0.5 font-mono text-xs"
        >
          <Globe className="ml-1.5 mr-1 hidden h-3.5 w-3.5 text-slate-400 sm:inline-block" />
          <button
            type="button"
            onClick={() => switchLanguage('id')}
            className={`rounded-full px-2 py-1 text-[11px] font-semibold transition sm:px-2.5 sm:text-xs ${
              currentLang === 'id'
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            ID
          </button>
          <button
            type="button"
            onClick={() => switchLanguage('en')}
            className={`rounded-full px-2 py-1 text-[11px] font-semibold transition sm:px-2.5 sm:text-xs ${
              currentLang === 'en'
                ? 'bg-sky-400 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            EN
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Popover */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto mt-2.5 w-full max-w-xs overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900/90 p-2 shadow-2xl backdrop-blur-xl md:hidden"
          >
            <ul className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(item.id);
                      }}
                      className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                          : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                      }`}
                    >
                      <span>{t(`nav.${item.key}`)}</span>
                      {isActive && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />}
                    </a>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
