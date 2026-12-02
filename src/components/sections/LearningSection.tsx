'use client';

import { learningItems } from '@/content/learning';

export default function LearningSection() {
  return (
    <section id="learning" className="min-h-screen w-full flex flex-col justify-center px-6 md:px-16 py-20 relative z-10">
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-12">
        <div className="flex items-center gap-3 font-mono text-xs text-accent uppercase tracking-widest">
          <span className="w-8 h-px bg-accent" />
          <span>[ACTIVE_ACADEMIC_FOCUS // CURRENTLY LEARNING]</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {learningItems.map((item, idx) => (
            <div
              key={item.code}
              data-agent-block={`learning-${item.code}`}
              data-agent-role={idx === 0 ? 'type' : idx === 1 ? 'telemetry' : 'motion'}
              data-agent-action={`loading ${item.code}`}
              className="p-8 rounded-2xl bg-surface/70 backdrop-blur-xl border border-surface-border flex flex-col justify-between gap-6 hover:border-accent/40 transition-all group"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-accent font-bold">{item.code}</span>
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    {item.status}
                  </span>
                </div>

                <h3 className="font-display text-2xl font-bold text-white group-hover:text-accent transition-colors">
                  {item.topic}
                </h3>

                <p className="text-hud-muted text-xs leading-relaxed font-sans">
                  {item.description}
                </p>
              </div>

              <div className="flex flex-col gap-3 border-t border-white/10 pt-4 font-mono text-xs">
                <span className="text-hud-muted font-semibold uppercase">Key Concepts:</span>
                <div className="flex flex-wrap gap-1.5">
                  {item.keyConcepts.map((concept) => (
                    <span key={concept} className="text-[10px] text-white/90 bg-white/5 border border-white/10 px-2 py-1 rounded">
                      {concept}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
