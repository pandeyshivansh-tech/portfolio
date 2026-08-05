'use client';

import { useEffect, useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import { siteConfig } from '@/content/config';

export default function OperatingSystemNav() {
  const [timeString, setTimeString] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const triggerCmdK = () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }));
  };

  return (
    <header className="fixed top-0 left-0 w-full z-[90] bg-[#060606]/60 backdrop-blur-xl border-b border-white/10 font-mono text-xs">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          <a href="#" className="flex items-center gap-3 font-bold tracking-wider text-white hover:text-accent transition-all group">
            <div className="relative w-7 h-7 rounded-full overflow-hidden border border-accent/40 group-hover:border-accent group-hover:scale-105 transition-all shadow-md shrink-0">
              <img
                src="/avatar.jpg"
                alt={siteConfig.name}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <span className="tracking-widest font-mono text-xs">{siteConfig.name.toUpperCase()}</span>
          </a>
        </div>

      <nav className="hidden md:flex items-center gap-6 text-hud-muted">
        <a href="#identity" className="hover:text-accent transition-colors">Identity</a>
        <a href="#about" className="hover:text-accent transition-colors">About</a>
        <a href="#projects" className="hover:text-accent transition-colors">Projects</a>
        <a href="#experience" className="hover:text-accent transition-colors">Experience</a>
        <a href="#skills" className="hover:text-accent transition-colors">Skills</a>
        <a href="#learning" className="hover:text-accent transition-colors">Learning</a>
        <a href="#telemetry" className="hover:text-accent transition-colors">Telemetry</a>
      </nav>

      <div className="flex items-center gap-4">
        <button
          onClick={triggerCmdK}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface border border-surface-border text-hud-muted hover:text-white hover:border-accent/40 transition-all text-xs"
        >
          <FiSearch className="text-accent" />
          <span className="hidden sm:inline">Spotlight</span>
          <kbd className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded text-white font-mono">⌘K</kbd>
        </button>

        <div className="hidden sm:flex items-center gap-2 text-hud-muted">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>{timeString}</span>
        </div>
      </div>
      </div>
    </header>
  );
}
