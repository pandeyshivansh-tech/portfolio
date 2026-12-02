'use client';

import { skillCategories } from '@/content/skills';
import { FiCode, FiGrid } from 'react-icons/fi';

export default function SkillsSection() {
  return (
    <section id="skills" className="min-h-screen w-full flex flex-col justify-center px-6 md:px-16 py-20 relative z-10">
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-12">
        <div className="flex items-center gap-3 font-mono text-xs text-accent uppercase tracking-widest">
          <span className="w-8 h-px bg-accent" />
          <span>[SYSTEM_CAPABILITIES // SKILLS]</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {skillCategories.map((cat, idx) => (
            <div
              key={cat.category}
              data-agent-block={`skills-cat-${idx}`}
              data-agent-role={idx % 2 === 0 ? 'architect' : 'telemetry'}
              data-agent-action="registering module"
              className="p-6 rounded-2xl bg-surface/70 backdrop-blur-xl border border-surface-border flex flex-col gap-6"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3 font-mono text-xs">
                <span className="text-white font-bold uppercase tracking-wider flex items-center gap-2">
                  <FiGrid className="text-accent" />
                  {cat.category}
                </span>
                <span className="text-hud-muted">{cat.skills.length} MODULES</span>
              </div>

              <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                {cat.skills.map((skill) => (
                  <div
                    key={skill.name}
                    className="p-3 rounded-lg bg-white/5 border border-white/5 flex items-center justify-between hover:border-accent/40 transition-colors"
                  >
                    <span className="text-white">{skill.name}</span>
                    <span className="text-[10px] text-accent font-semibold">{skill.level}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
