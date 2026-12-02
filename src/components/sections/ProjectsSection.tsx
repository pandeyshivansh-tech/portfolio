'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { flagshipProjects, CaseStudy } from '@/content/projects';
import { FiGithub, FiExternalLink, FiLayers, FiMaximize2, FiX } from 'react-icons/fi';

export default function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState<CaseStudy | null>(null);
  const [mounted, setMounted] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!selectedProject) return;

    const prevOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    window.dispatchEvent(new CustomEvent('lenis:lock', { detail: { locked: true } }));

    const mainEl = document.querySelector('main');
    if (mainEl) mainEl.setAttribute('inert', '');

    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.dispatchEvent(new CustomEvent('lenis:lock', { detail: { locked: false } }));
      if (mainEl) mainEl.removeAttribute('inert');
      window.removeEventListener('keydown', handleKeyDown);
      lastTriggerRef.current?.focus();
    };
  }, [selectedProject]);

  const openProject = (project: CaseStudy, triggerEl?: HTMLElement | null) => {
    lastTriggerRef.current = triggerEl ?? null;
    setSelectedProject(project);
  };

  return (
    <section id="projects" className="min-h-screen w-full flex flex-col justify-center px-6 md:px-16 py-20 relative z-10">
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-12">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 font-mono text-xs text-accent uppercase tracking-widest">
            <span className="w-8 h-px bg-accent" />
            <span>[FLAGSHIP_CASE_STUDIES]</span>
          </div>
          <span className="font-mono text-xs text-hud-muted">{flagshipProjects.length} REPOSITORIES &amp; CASE STUDIES</span>
        </div>

        <div className="flex flex-col gap-8">
          {flagshipProjects.map((project, index) => (
            <div
              key={project.id}
              data-agent-block={`project-${project.id}`}
              data-agent-role={index % 2 === 0 ? 'architect' : 'motion'}
              data-agent-action="mounting case study"
              className="p-8 rounded-2xl bg-surface/70 backdrop-blur-xl border border-surface-border hover:border-accent/40 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-6 group cursor-pointer"
              onClick={(e) => openProject(project, e.currentTarget)}
            >
              <div className="flex flex-col gap-3 max-w-2xl">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-accent font-bold">0{index + 1}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-mono text-hud-muted">
                    {project.category}
                  </span>
                </div>
                <h3 className="font-display text-3xl font-extrabold text-white group-hover:text-accent transition-colors">
                  {project.title}
                </h3>
                <p className="text-hud-muted text-sm leading-relaxed">
                  {project.shortDescription}
                </p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {project.techStack.map((tech) => (
                    <span key={tech} className="text-[11px] font-mono text-hud-muted bg-white/5 px-2.5 py-1 rounded">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openProject(project, e.currentTarget);
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent/10 border border-accent/30 text-accent font-mono text-xs hover:bg-accent hover:text-black transition-all"
                >
                  <FiMaximize2 />
                  <span>VIEW CASE STUDY</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Portaled Full Case Study Modal Overlay (escapes section z-10 stacking context) */}
      {mounted &&
        selectedProject &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
            data-lenis-prevent
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-[9500] bg-black/85 backdrop-blur-2xl flex items-center justify-center p-4 md:p-10 overflow-y-auto overscroll-contain"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent
              className="w-full max-w-4xl bg-[#111111] border border-accent/40 rounded-2xl p-6 md:p-10 text-white font-sans shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto overscroll-contain"
            >
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Close case study"
                onClick={() => setSelectedProject(null)}
                className="sticky top-0 float-right p-2 rounded-lg bg-white/10 hover:bg-accent hover:text-black transition-colors text-white z-10"
              >
                <FiX className="w-5 h-5" />
              </button>

              <div className="flex flex-col gap-6">
                <div className="flex items-center gap-3 font-mono text-xs text-accent">
                  <FiLayers />
                  <span>CASE STUDY // {selectedProject.category.toUpperCase()}</span>
                </div>

                <h2 id="case-study-title" className="font-display text-4xl sm:text-5xl font-extrabold text-white">
                  {selectedProject.title}
                </h2>

                <p className="text-hud-muted text-base leading-relaxed border-b border-white/10 pb-6">
                  {selectedProject.shortDescription}
                </p>

                {/* Case Study Grid Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-mono text-xs">
                  <div className="flex flex-col gap-2 p-4 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-accent font-bold uppercase">01. Problem Statement</span>
                    <p className="text-hud-muted font-sans text-xs leading-relaxed">{selectedProject.problem}</p>
                  </div>

                  <div className="flex flex-col gap-2 p-4 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-accent font-bold uppercase">02. Research &amp; Discovery</span>
                    <p className="text-hud-muted font-sans text-xs leading-relaxed">{selectedProject.research}</p>
                  </div>

                  <div className="flex flex-col gap-2 p-4 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-accent font-bold uppercase">03. UI/UX Architecture</span>
                    <p className="text-hud-muted font-sans text-xs leading-relaxed">{selectedProject.design}</p>
                  </div>

                  <div className="flex flex-col gap-2 p-4 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-accent font-bold uppercase">04. Engineering Challenges</span>
                    <p className="text-hud-muted font-sans text-xs leading-relaxed">{selectedProject.challenges}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 bg-accent/5 p-4 rounded-xl border border-accent/20">
                  <span className="font-mono text-xs text-accent font-bold uppercase">05. Results &amp; Metrics</span>
                  <p className="text-hud-muted text-sm leading-relaxed">{selectedProject.results}</p>
                  <div className="grid grid-cols-3 gap-4 mt-2">
                    {selectedProject.metrics.map((m) => (
                      <div key={m.label} className="flex flex-col items-center justify-center p-3 rounded-lg bg-surface border border-surface-border">
                        <span className="font-mono text-lg font-bold text-accent">{m.value}</span>
                        <span className="font-mono text-[10px] text-hud-muted uppercase">{m.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                  <div className="flex items-center gap-2">
                    {selectedProject.liveUrl && (
                      <a
                        href={selectedProject.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-black font-mono font-bold text-xs hover:bg-accent-light transition-all"
                      >
                        <FiExternalLink />
                        <span>REPOSITORY / DEMO</span>
                      </a>
                    )}
                  </div>

                  <a
                    href={`https://github.com/pandeyshivansh-tech/${selectedProject.githubRepo}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 text-white font-mono text-xs hover:bg-white/20 transition-colors"
                  >
                    <FiGithub />
                    <span>VIEW ON GITHUB</span>
                  </a>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
