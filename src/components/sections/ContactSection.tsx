'use client';

import { useState } from 'react';
import { siteConfig } from '@/content/config';
import { socialLinks } from '@/content/socials';
import { FiMail, FiCopy, FiCheck, FiGithub, FiLinkedin, FiCode, FiInstagram } from 'react-icons/fi';

export default function ContactSection() {
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard.writeText(siteConfig.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getSocialIcon = (iconName: string) => {
    switch (iconName) {
      case 'github': return <FiGithub />;
      case 'linkedin': return <FiLinkedin />;
      case 'instagram': return <FiInstagram />;
      case 'code': return <FiCode />;
      default: return <FiMail />;
    }
  };

  return (
    <section id="contact" className="min-h-screen w-full flex flex-col justify-center px-6 md:px-16 py-20 relative z-10 font-mono">
      <div className="max-w-4xl mx-auto w-full flex flex-col gap-12 text-center items-center">
        <div className="flex items-center gap-3 font-mono text-xs text-accent uppercase tracking-widest">
          <span className="w-8 h-px bg-accent" />
          <span>[DISPATCH // INITIATE CONTACT]</span>
          <span className="w-8 h-px bg-accent" />
        </div>

        <div className="flex flex-col gap-4">
          <h2
            data-agent-block="contact-heading"
            data-agent-role="type"
            data-agent-reveal="wipe"
            data-agent-action="composing dispatch"
            className="font-display text-4xl sm:text-6xl font-extrabold text-white"
          >
            Let&apos;s Build Something <span className="text-accent">Unforgettable</span>.
          </h2>
          <p className="text-hud-muted text-sm sm:text-base font-sans max-w-xl mx-auto leading-relaxed">
            Targeting high-impact engineering roles, technical internships, and creative digital collaborations.
          </p>
        </div>

        {/* Email Dispatch Box */}
        <div
          data-agent-block="contact-dispatch"
          data-agent-role="architect"
          data-agent-action="mounting dispatch"
          className="w-full p-6 sm:p-8 rounded-2xl bg-[#0d0d12]/95 backdrop-blur-xl border border-accent/40 flex flex-col items-center gap-6 shadow-2xl overflow-hidden max-w-full"
        >
          <span className="text-xs text-hud-muted uppercase tracking-wider font-bold">DIRECT EMAIL DISPATCH</span>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-full">
            <span className="text-xs xs:text-sm sm:text-lg md:text-2xl font-bold text-white tracking-wide bg-black/80 px-4 sm:px-6 py-3 rounded-xl border border-white/20 select-all max-w-full truncate break-all sm:break-normal text-center">
              {siteConfig.email}
            </span>

            <button
              onClick={copyEmail}
              className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-accent text-black font-bold text-xs hover:bg-accent-light transition-all cursor-pointer shadow-lg shrink-0 w-full sm:w-auto"
            >
              {copied ? <FiCheck className="w-4 h-4" /> : <FiCopy className="w-4 h-4" />}
              <span>{copied ? 'COPIED TO CLIPBOARD!' : 'COPY EMAIL'}</span>
            </button>
          </div>
        </div>

        {/* Social Links Cards with Dark High-Contrast Background */}
        <div
          data-agent-block="contact-socials"
          data-agent-role="motion"
          data-agent-action="linking channels"
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full"
        >
          {socialLinks.map((social) => (
            <a
              key={social.name}
              href={social.url}
              target="_blank"
              rel="noopener"
              className="p-5 rounded-xl bg-[#0d0d12]/95 backdrop-blur-xl border border-white/20 hover:border-accent shadow-xl flex items-center justify-center gap-3 text-xs font-bold text-white hover:text-accent transition-all group"
            >
              <span className="text-accent group-hover:scale-110 transition-transform text-base">{getSocialIcon(social.icon)}</span>
              <span>{social.name}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
