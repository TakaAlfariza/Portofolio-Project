import React, { useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import type { Project } from '../types/portfolio';
import { AboutSection } from '../components/public/AboutSection';
import { AvailableBadge } from '../components/public/AvailableBadge';
import { CertificatesSection } from '../components/public/CertificatesSection';
import { ContactSection } from '../components/public/ContactSection';
import { ExperienceSection } from '../components/public/ExperienceSection';
import { FloatingNavbar } from '../components/public/FloatingNavbar';
import { Footer } from '../components/public/Footer';
import { HeroSection } from '../components/public/HeroSection';
import { ProjectDetailModal } from '../components/public/ProjectDetailModal';
import { ProjectsSection } from '../components/public/ProjectsSection';
import { SkillsSection } from '../components/public/SkillsSection';
import { TerminalPreloader } from '../components/public/TerminalPreloader';

export const PortfolioPage: React.FC = () => {
  const { portfolio, downloadCv, submitContactMessage, backendOnline } = usePortfolio();
  const [showPreloader, setShowPreloader] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('alfariza_boot_seen') !== 'true';
    } catch {
      return true;
    }
  });
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const handleCompletePreloader = () => {
    setShowPreloader(false);
    try {
      sessionStorage.setItem('alfariza_boot_seen', 'true');
    } catch {
      // Ignore sessionStorage issue
    }
  };

  const handleReplayBoot = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setShowPreloader(true);
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <TerminalPreloader isOpen={showPreloader} onComplete={handleCompletePreloader} />

      <FloatingNavbar brandName={portfolio.profile.hero_brand_name || 'ALFARIZA'} />

      <main>
        <HeroSection profile={portfolio.profile} />
        <AboutSection
          profile={portfolio.profile}
          roleHighlights={portfolio.roleHighlights}
          onDownloadCv={downloadCv}
        />
        <SkillsSection skillCategories={portfolio.skillCategories} />
        <ExperienceSection experiences={portfolio.experiences} />
        <ProjectsSection
          projects={portfolio.projects}
          onSelectProject={(project) => setSelectedProject(project)}
        />
        <CertificatesSection certificates={portfolio.certificates} />
        <ContactSection
          profile={portfolio.profile}
          onSubmitMessage={submitContactMessage}
        />
      </main>

      <Footer
        ownerName={portfolio.profile.full_name}
        backendOnline={backendOnline}
        onReplayBoot={handleReplayBoot}
      />

      <AvailableBadge profile={portfolio.profile} />

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
};
