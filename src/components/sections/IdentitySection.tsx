'use client';

export default function IdentitySection() {
  return (
    <section id="identity" className="min-h-screen w-full flex flex-col justify-center px-6 md:px-16 py-20 relative z-10">
      <div className="max-w-5xl mx-auto w-full flex flex-col gap-8">
        <div className="flex items-center gap-3 font-mono text-xs text-accent uppercase tracking-widest">
          <span className="w-8 h-px bg-accent" />
          <span>[SYSTEM_IDENTITY]</span>
        </div>

        <div className="flex flex-col gap-6">
          <h2
            data-agent-block="identity-headline"
            data-agent-role="type"
            data-agent-reveal="wipe"
            data-agent-action="composing thesis"
            className="font-display text-4xl sm:text-6xl md:text-7xl font-extrabold text-white leading-tight"
          >
            &ldquo;I engineer <span className="text-accent">beautiful</span> digital experiences.&rdquo;
          </h2>
          <p
            data-agent-block="identity-sub"
            data-agent-role="architect"
            data-agent-action="framing copy"
            className="text-hud-muted text-base sm:text-xl max-w-2xl font-sans leading-relaxed"
          >
            Not templates. Not boilerplate code. Modern web development blending clean frontend code with sleek user experiences.
          </p>
        </div>
      </div>
    </section>
  );
}
