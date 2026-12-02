'use client';

import { aboutContent } from '@/content/about';
import { FiCpu, FiFilm, FiZap } from 'react-icons/fi';

export default function AboutSection() {
  const icons = [<FiCpu key="cpu" />, <FiFilm key="film" />, <FiZap key="zap" />];

  return (
    <section id="about" className="min-h-screen w-full flex flex-col justify-center px-6 md:px-16 py-20 relative z-10">
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-12">
        <div className="flex items-center gap-3 font-mono text-xs text-accent uppercase tracking-widest">
          <span className="w-8 h-px bg-accent" />
          <span>[SYSTEM_CORE // ABOUT]</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
          <div
            data-agent-block="about-narrative"
            data-agent-role="type"
            data-agent-action="writing narrative"
            className="flex flex-col gap-6"
          >
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-white">
              {aboutContent.headline}
            </h2>
            <p className="font-mono text-xs text-accent">
              {aboutContent.subheading}
            </p>
            {aboutContent.narrative.map((para, i) => (
              <p key={i} className="text-hud-muted text-sm sm:text-base leading-relaxed">
                {para}
              </p>
            ))}
          </div>

          <div className="flex flex-col gap-6">
            <h3 className="font-mono text-xs text-hud-muted uppercase tracking-wider">
              ENGINEERING PHILOSOPHY
            </h3>
            <div className="flex flex-col gap-4">
              {aboutContent.philosophy.map((item, idx) => (
                <div
                  key={item.title}
                  data-agent-block={`about-card-${idx}`}
                  data-agent-role={idx % 2 === 0 ? 'architect' : 'motion'}
                  data-agent-action="building principle"
                  className="p-6 rounded-xl bg-surface/70 backdrop-blur-xl border border-surface-border hover:border-accent/40 transition-all flex items-start gap-4 group"
                >
                  <div className="p-3 rounded-lg bg-accent/10 text-accent text-xl group-hover:scale-110 transition-transform">
                    {icons[idx]}
                  </div>
                  <div className="flex flex-col gap-1">
                    <h4 className="text-white font-semibold text-base font-sans">{item.title}</h4>
                    <p className="text-hud-muted text-xs leading-relaxed">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
