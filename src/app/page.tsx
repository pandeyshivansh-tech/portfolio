import { FiInstagram } from 'react-icons/fi';
import FrameSequenceCanvas from '@/components/canvas/FrameSequenceCanvas';
import HeroSection from '@/components/sections/HeroSection';
import IdentitySection from '@/components/sections/IdentitySection';
import AboutSection from '@/components/sections/AboutSection';
import ProjectsSection from '@/components/sections/ProjectsSection';
import ExperienceSection from '@/components/sections/ExperienceSection';
import SkillsSection from '@/components/sections/SkillsSection';
import LearningSection from '@/components/sections/LearningSection';
import TelemetrySection from '@/components/sections/TelemetrySection';
import ContactSection from '@/components/sections/ContactSection';

export default function Home() {
  return (
    <main className="relative w-full bg-[#060606] text-[#F7F7F7]">
      {/* Background Frame Sequence Canvas */}
      <FrameSequenceCanvas />

      {/* Foreground Operating System Sections */}
      <div className="relative z-10 w-full flex flex-col">
        <HeroSection />
        <IdentitySection />
        <AboutSection />
        <ProjectsSection />
        <ExperienceSection />
        <SkillsSection />
        <LearningSection />
        <TelemetrySection />
        <ContactSection />

        <footer className="w-full relative z-10 -mt-4 pt-2 pb-12 px-6 font-mono text-xs text-hud-muted flex justify-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-3 sm:gap-5 px-6 py-3 rounded-full bg-white/[0.04] backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)] transition-all hover:bg-white/[0.07] hover:border-white/20">
            <span className="text-white/80 font-medium">© {new Date().getFullYear()} Shivansh Pandey</span>
            <span className="text-white/20">•</span>
            <a
              href="https://www.instagram.com/itshivanshere?igsh=b3FsZWh3ZnlydDd5"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-hud-muted hover:text-accent transition-all group"
            >
              <FiInstagram className="w-4 h-4 text-accent group-hover:scale-110 transition-transform" />
              <span>Instagram</span>
            </a>
          </div>
        </footer>
      </div>
    </main>
  );
}
