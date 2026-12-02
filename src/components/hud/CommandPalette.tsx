'use client';

import { useEffect, useState } from 'react';
import { Command } from 'cmdk';
import { FiSearch, FiCode, FiUser, FiBriefcase, FiBookOpen, FiTerminal, FiExternalLink, FiMail, FiInstagram, FiCpu } from 'react-icons/fi';
import { siteConfig } from '@/content/config';

export default function CommandPalette() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, []);

  const runCommand = (action: () => void) => {
    setOpen(false);
    action();
  };

  if (!open) return null;

  return (
    <div
      onClick={() => setOpen(false)}
      className="fixed inset-0 z-[10000] bg-black/70 backdrop-blur-md flex items-start justify-center pt-[12vh] p-4 cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-[#111111] border border-accent/30 rounded-xl shadow-2xl overflow-hidden font-mono cursor-default"
      >
        <Command className="w-full text-white">
          <div className="flex items-center border-b border-white/10 px-4 py-3">
            <FiSearch className="w-5 h-5 text-accent mr-3" />
            <Command.Input
              autoFocus
              placeholder="Type a command or search sections... (Cmd + K)"
              className="w-full bg-transparent outline-none text-sm text-white placeholder-hud-muted font-sans"
            />
            <button
              onClick={() => setOpen(false)}
              className="text-[10px] text-hud-muted bg-white/10 hover:bg-white/20 hover:text-white px-2 py-1 rounded transition-colors cursor-pointer"
              title="Close Spotlight"
            >
              ESC
            </button>
          </div>

          <Command.List data-lenis-prevent className="max-h-[340px] overflow-y-auto p-2 overscroll-contain">
            <Command.Empty className="p-4 text-xs text-hud-muted text-center">
              No matching HUD telemetry commands found.
            </Command.Empty>

            <Command.Group heading="Agentic OS Actions" className="text-[11px] text-accent/80 font-bold px-2 py-1 uppercase tracking-wider">
              <Command.Item
                onSelect={() => runCommand(() => window.dispatchEvent(new CustomEvent('agentic:replay')))}
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-white/5 cursor-pointer text-xs transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FiCpu className="text-accent" />
                  <span>Replay Agentic Multi-Cursor Build</span>
                </div>
                <span className="text-[10px] text-accent">SWARM</span>
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Navigation" className="text-[11px] text-accent/80 font-bold px-2 py-1 uppercase tracking-wider mt-2">
              <Command.Item
                onSelect={() => runCommand(() => window.location.hash = '#identity')}
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-white/5 cursor-pointer text-xs transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FiUser className="text-accent" />
                  <span>Identity & Philosophy</span>
                </div>
                <span className="text-[10px] text-hud-muted">#identity</span>
              </Command.Item>

              <Command.Item
                onSelect={() => runCommand(() => window.location.hash = '#about')}
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-white/5 cursor-pointer text-xs transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FiTerminal className="text-accent" />
                  <span>About & System Core</span>
                </div>
                <span className="text-[10px] text-hud-muted">#about</span>
              </Command.Item>

              <Command.Item
                onSelect={() => runCommand(() => window.location.hash = '#projects')}
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-white/5 cursor-pointer text-xs transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FiCode className="text-accent" />
                  <span>Flagship Case Studies</span>
                </div>
                <span className="text-[10px] text-hud-muted">#projects</span>
              </Command.Item>

              <Command.Item
                onSelect={() => runCommand(() => window.location.hash = '#experience')}
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-white/5 cursor-pointer text-xs transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FiBriefcase className="text-accent" />
                  <span>Experience & Education</span>
                </div>
                <span className="text-[10px] text-hud-muted">#experience</span>
              </Command.Item>

              <Command.Item
                onSelect={() => runCommand(() => window.location.hash = '#learning')}
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-white/5 cursor-pointer text-xs transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FiBookOpen className="text-accent" />
                  <span>Active Coursework (ADA, DE, AP)</span>
                </div>
                <span className="text-[10px] text-hud-muted">#learning</span>
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Telemetry & External Links" className="text-[11px] text-accent/80 font-bold px-2 py-1 uppercase tracking-wider mt-2">
              <Command.Item
                onSelect={() => runCommand(() => window.open(`https://github.com/${siteConfig.githubUser}`, '_blank'))}
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-white/5 cursor-pointer text-xs transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FiExternalLink className="text-accent" />
                  <span>GitHub Profile (@{siteConfig.githubUser})</span>
                </div>
              </Command.Item>

              <Command.Item
                onSelect={() => runCommand(() => window.open(`https://leetcode.com/u/${siteConfig.leetcodeUser}`, '_blank'))}
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-white/5 cursor-pointer text-xs transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FiExternalLink className="text-accent" />
                  <span>LeetCode Profile (@{siteConfig.leetcodeUser})</span>
                </div>
              </Command.Item>

              <Command.Item
                onSelect={() => runCommand(() => window.open(`https://www.linkedin.com/in/${siteConfig.linkedinUser}`, '_blank'))}
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-white/5 cursor-pointer text-xs transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FiExternalLink className="text-accent" />
                  <span>LinkedIn Profile</span>
                </div>
              </Command.Item>

              <Command.Item
                onSelect={() => runCommand(() => window.open(siteConfig.instagramUrl, '_blank'))}
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-white/5 cursor-pointer text-xs transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FiInstagram className="text-accent" />
                  <span>Instagram Profile</span>
                </div>
              </Command.Item>

              <Command.Item
                onSelect={() => runCommand(() => { navigator.clipboard.writeText(siteConfig.email); alert('Email address copied to clipboard!'); })}
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-white/5 cursor-pointer text-xs transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FiMail className="text-accent" />
                  <span>Copy Dispatch Email ({siteConfig.email})</span>
                </div>
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
