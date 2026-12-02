'use client';

import { experienceTimeline } from '@/content/experience';
import { educationHistory } from '@/content/education';
import { FiBriefcase, FiBook } from 'react-icons/fi';

export default function ExperienceSection() {
  return (
    <section id="experience" className="min-h-screen w-full flex flex-col justify-center px-6 md:px-16 py-20 relative z-10">
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-12">
        <div className="flex items-center gap-3 font-mono text-xs text-accent uppercase tracking-widest">
          <span className="w-8 h-px bg-accent" />
          <span>[MILESTONES // EXPERIENCE & EDUCATION]</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Experience Column */}
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3 text-white font-mono text-sm font-bold uppercase tracking-wider">
              <FiBriefcase className="text-accent" />
              <span>Engineering Journey</span>
            </div>

            <div className="flex flex-col gap-6 border-l-2 border-accent/20 pl-6 ml-2">
              {experienceTimeline.map((item, idx) => (
                <div
                  key={item.id}
                  data-agent-block={`experience-${item.id}`}
                  data-agent-role={idx % 2 === 0 ? 'architect' : 'motion'}
                  data-agent-action="timeline"
                  className="flex flex-col gap-2 relative group rounded-xl p-2 -m-2"
                >
                  <span className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-accent ring-4 ring-black" />
                  <span className="font-mono text-xs text-accent font-semibold">{item.period}</span>
                  <h4 className="font-display text-2xl font-bold text-white group-hover:text-accent transition-colors">
                    {item.role}
                  </h4>
                  <span className="font-mono text-xs text-hud-muted">{item.organization}</span>
                  <p className="text-hud-muted text-xs leading-relaxed mt-1">
                    {item.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {item.skills.map((s) => (
                      <span key={s} className="text-[10px] font-mono text-white/80 bg-white/5 px-2 py-0.5 rounded">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Education Column */}
          <div className="flex flex-col gap-6">
            <div className="flex items-center gap-3 text-white font-mono text-sm font-bold uppercase tracking-wider">
              <FiBook className="text-accent" />
              <span>Academic Foundations</span>
            </div>

            <div className="flex flex-col gap-6 border-l-2 border-white/10 pl-6 ml-2">
              {educationHistory.map((edu, idx) => (
                <div
                  key={idx}
                  data-agent-block={`education-${idx}`}
                  data-agent-role="type"
                  data-agent-action="degree"
                  className="flex flex-col gap-2 relative rounded-xl p-2 -m-2"
                >
                  <span className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-white/40 ring-4 ring-black" />
                  <span className="font-mono text-xs text-accent font-semibold">{edu.period}</span>
                  <h4 className="font-display text-2xl font-bold text-white">{edu.degree}</h4>
                  <span className="font-mono text-xs text-hud-muted">{edu.institution}</span>
                  <ul className="flex flex-col gap-1.5 mt-2">
                    {edu.highlights.map((h, i) => (
                      <li key={i} className="text-hud-muted text-xs leading-relaxed flex items-start gap-2">
                        <span className="text-accent">•</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
