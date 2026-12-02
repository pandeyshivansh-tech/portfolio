'use client';

import { siteConfig } from '@/content/config';
import { FiArrowDown } from 'react-icons/fi';

export default function HeroSection() {
  return (
    <section id="hero" className="min-h-screen w-full flex flex-col justify-between p-6 md:p-12 pt-28 pb-12 relative z-10 select-none">
      <div className="flex items-center justify-between w-full font-mono text-xs text-hud-muted">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>SYSTEM // ONLINE</span>
        </div>
        <span className="uppercase tracking-widest text-accent font-semibold">{siteConfig.title}</span>
      </div>

      <div className="my-auto text-center flex flex-col items-center justify-center">
        <div
          data-agent-block="hero-badge"
          data-agent-role="architect"
          data-agent-action="snapping badge"
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-accent font-mono text-xs mb-6 backdrop-blur-md"
        >
          <span>{siteConfig.university}</span>
          <span>•</span>
          <span>Class of {siteConfig.graduationYear}</span>
        </div>

        <div className="relative">
          <h1
            data-agent-block="hero-name-top"
            data-agent-role="type"
            data-agent-reveal="wipe"
            data-agent-action="streaming Syne"
            className="font-display font-extrabold text-[12vw] sm:text-[14vw] 2xl:text-[180px] leading-none tracking-tight text-white uppercase drop-shadow-2xl"
          >
            SHIVANSH
          </h1>
          <h1
            data-agent-block="hero-name-bottom"
            data-agent-role="type"
            data-agent-reveal="wipe"
            data-agent-action="stroking glyph"
            className="font-display font-extrabold text-[12vw] sm:text-[14vw] 2xl:text-[180px] leading-none tracking-tight text-transparent stroke-accent uppercase -mt-[4vw] sm:-mt-[5vw] 2xl:-mt-[60px] opacity-80"
          >
            PANDEY
          </h1>
        </div>

        <p
          data-agent-block="hero-tagline"
          data-agent-role="architect"
          data-agent-action="aligning copy"
          className="font-mono text-sm sm:text-base text-hud-muted max-w-xl mt-6 tracking-wide leading-relaxed bg-black/40 p-4 rounded-xl backdrop-blur-md border border-white/5"
        >
          {siteConfig.tagline}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 items-center justify-between w-full gap-4 font-mono text-xs text-hud-muted">
        <div className="flex items-center gap-3 justify-center sm:justify-start">
          <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
          <span>{siteConfig.location}</span>
        </div>

        <div className="flex items-center justify-center">
          <a
            href="#identity"
            data-agent-block="hero-cta"
            data-agent-role="motion"
            data-agent-action="wiring CTA"
            className="group flex items-center gap-3 px-5 py-2.5 rounded-full bg-accent/10 border border-accent/40 text-accent font-semibold text-xs hover:bg-accent hover:text-black hover:shadow-[0_0_25px_rgba(245,158,11,0.45)] transition-all duration-300 backdrop-blur-md cursor-pointer"
          >
            <span className="tracking-wider">SCROLL TO PORTFOLIO</span>
            <div className="w-5 h-5 rounded-full bg-accent/20 group-hover:bg-black/20 flex items-center justify-center transition-colors">
              <FiArrowDown className="w-3 h-3 group-hover:translate-y-0.5 transition-transform duration-300" />
            </div>
          </a>
        </div>

        <div className="hidden sm:flex items-center justify-end text-hud-muted/70 text-right">
          <span>{siteConfig.brandMotto}</span>
        </div>
      </div>
    </section>
  );
}
