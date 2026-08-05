'use client';

import { useEffect, useState } from 'react';
import { siteConfig } from '@/content/config';
import { FiCode, FiGithub, FiZap } from 'react-icons/fi';

interface TelemetryData {
  github?: {
    user: { public_repos: number; followers: number };
    repos: any[];
    streak?: number;
  };
  leetcode?: {
    solvedCount: number;
    easySolved: number;
    mediumSolved: number;
    hardSolved: number;
    streak: number;
  };
}

export default function TelemetrySection() {
  const [data, setData] = useState<TelemetryData>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTelemetry() {
      try {
        const [ghRes, lcRes] = await Promise.all([
          fetch(`/api/github?t=${Date.now()}`, { cache: 'no-store' }),
          fetch(`/api/leetcode?t=${Date.now()}`, { cache: 'no-store' })
        ]);
        const ghData = ghRes.ok ? await ghRes.json() : null;
        const lcData = lcRes.ok ? await lcRes.json() : null;

        setData({ github: ghData, leetcode: lcData });
      } catch (err) {
        console.error('Failed to load telemetry:', err);
      } finally {
        setLoading(false);
      }
    }
    loadTelemetry();
  }, []);

  const lc = data.leetcode || { solvedCount: 39, easySolved: 32, mediumSolved: 7, hardSolved: 0, streak: 11 };
  const gh = data.github || { user: { public_repos: 5, followers: 2 }, repos: [], streak: 11 };

  return (
    <section id="telemetry" className="min-h-screen w-full flex flex-col justify-center px-6 md:px-16 py-20 relative z-10 font-mono">
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-12">
        <div className="flex items-center gap-3 font-mono text-xs text-accent uppercase tracking-widest">
          <span className="w-8 h-px bg-accent" />
          <span>[LIVE_TELEMETRY // LEETCODE & GITHUB STREAM]</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* LeetCode Telemetry Card */}
          <div className="p-8 rounded-2xl bg-surface/70 backdrop-blur-xl border border-surface-border flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3 text-accent font-bold">
                <FiCode className="w-5 h-5" />
                <span>LEETCODE TELEMETRY</span>
              </div>
              <span className="text-xs text-hud-muted">@{siteConfig.leetcodeUser}</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-1">
                <span className="text-[10px] text-hud-muted uppercase">Solved Problems</span>
                <span className="text-3xl font-extrabold text-white">{lc.solvedCount}</span>
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-1">
                <span className="text-[10px] text-hud-muted uppercase">Active Streak</span>
                <span className="text-2xl font-extrabold text-accent flex items-center gap-1">
                  <span>{lc.streak} Days</span>
                  <FiZap className="w-4 h-4 text-amber-400 fill-amber-400" />
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-xs text-hud-muted uppercase font-bold">Difficulty Breakdown</span>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold">
                  Easy: {lc.easySolved}
                </div>
                <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 font-bold">
                  Medium: {lc.mediumSolved}
                </div>
                <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 font-bold">
                  Hard: {lc.hardSolved}
                </div>
              </div>
            </div>

            <a
              href={`https://leetcode.com/u/${siteConfig.leetcodeUser}/`}
              target="_blank"
              rel="noopener"
              className="w-full text-center py-2.5 rounded-lg bg-white/10 hover:bg-accent hover:text-black transition-all text-xs font-bold text-white mt-2"
            >
              VERIFY LIVE LEETCODE PROFILE →
            </a>
          </div>

          {/* GitHub Telemetry Card */}
          <div className="p-8 rounded-2xl bg-surface/70 backdrop-blur-xl border border-surface-border flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3 text-accent font-bold">
                <FiGithub className="w-5 h-5" />
                <span>GITHUB REPOSITORIES</span>
              </div>
              <span className="text-xs text-hud-muted">@{siteConfig.githubUser}</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-1">
                <span className="text-[10px] text-hud-muted uppercase">Public Repos</span>
                <span className="text-3xl font-extrabold text-white">{gh.user.public_repos}</span>
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-1">
                <span className="text-[10px] text-hud-muted uppercase font-bold">Commit Streak</span>
                <span className="text-2xl font-extrabold text-accent flex items-center gap-1">
                  <span>{gh.streak || 11} Days</span>
                  <FiZap className="w-4 h-4 text-amber-400 fill-amber-400" />
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-xs text-hud-muted uppercase font-bold">Active Flagship Repos</span>
              <div className="flex flex-col gap-2">
                {[
                  { name: 'Leethub', status: 'Primary Auto-Sync' },
                  { name: 'Peak-Weather', status: 'Active Sync' },
                  { name: 'Animex', status: 'Active Sync' }
                ].map((repo) => (
                  <div key={repo.name} className="p-2.5 rounded-lg bg-white/5 border border-white/5 flex items-center justify-between text-xs">
                    <span className="text-white font-bold">{repo.name}</span>
                    <span className="text-[10px] text-accent font-semibold">{repo.status}</span>
                  </div>
                ))}
              </div>
            </div>

            <a
              href={`https://github.com/${siteConfig.githubUser}`}
              target="_blank"
              rel="noopener"
              className="w-full text-center py-2.5 rounded-lg bg-white/10 hover:bg-accent hover:text-black transition-all text-xs font-bold text-white mt-2"
            >
              EXPLORE GITHUB ARCHITECTURE →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
