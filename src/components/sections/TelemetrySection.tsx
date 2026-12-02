'use client';

import { useCallback, useEffect, useState } from 'react';
import { siteConfig } from '@/content/config';
import { FiCode, FiExternalLink, FiGithub, FiRefreshCw, FiStar, FiZap } from 'react-icons/fi';

interface GitHubRepoItem {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
}

interface TelemetryData {
  github?: {
    user: { public_repos: number; followers: number };
    repos: GitHubRepoItem[];
    streak: number;
    longestStreak?: number;
    totalContributions?: number;
    degraded?: boolean;
    unavailable?: boolean;
  };
  leetcode?: {
    solvedCount: number;
    easySolved: number;
    mediumSolved: number;
    hardSolved: number;
    streak: number;
    maxStreak?: number;
    totalActiveDays?: number;
    unavailable?: boolean;
  };
}

export default function TelemetrySection() {
  const [data, setData] = useState<TelemetryData>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadTelemetry = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const suffix = forceRefresh ? `refresh=1&t=${Date.now()}` : `t=${Date.now()}`;
      const [ghRes, lcRes] = await Promise.all([
        fetch(`/api/github?${suffix}`, { cache: 'no-store' }),
        fetch(`/api/leetcode?${suffix}`, { cache: 'no-store' }),
      ]);
      const ghData = ghRes.ok ? await ghRes.json() : { unavailable: true };
      const lcData = lcRes.ok ? await lcRes.json() : { unavailable: true };

      setData({ github: ghData, leetcode: lcData });
    } catch (err) {
      console.error('Failed to load telemetry:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadTelemetry(false);
  }, [loadTelemetry]);

  const lc = data.leetcode;
  const gh = data.github;

  return (
    <section id="telemetry" className="min-h-screen w-full flex flex-col justify-center px-6 md:px-16 py-20 relative z-10 font-mono">
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 font-mono text-xs text-accent uppercase tracking-widest">
            <span className="w-8 h-px bg-accent" />
            <span>[LIVE_TELEMETRY // LEETCODE &amp; GITHUB STREAM]</span>
          </div>

          <button
            type="button"
            onClick={() => loadTelemetry(true)}
            disabled={loading || refreshing}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface/80 border border-surface-border text-xs text-hud-muted hover:text-white hover:border-accent/40 transition-colors disabled:opacity-50"
          >
            <FiRefreshCw className={`w-3.5 h-3.5 text-accent ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'SYNCING...' : 'REFRESH TELEMETRY'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* LeetCode Telemetry Card */}
          <div
            data-agent-block="telemetry-leetcode"
            data-agent-role="telemetry"
            data-agent-action="streaming LeetCode"
            className="p-8 rounded-2xl bg-surface/70 backdrop-blur-xl border border-surface-border flex flex-col gap-6"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3 text-accent font-bold">
                <FiCode className="w-5 h-5" />
                <span>LEETCODE TELEMETRY</span>
              </div>
              <div className="flex items-center gap-2">
                {!loading && lc?.unavailable ? (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/15 text-rose-400 border border-rose-500/30">
                    UNREACHABLE
                  </span>
                ) : (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    {loading ? 'SYNCING' : 'LIVE'}
                  </span>
                )}
                <span className="text-xs text-hud-muted">@{siteConfig.leetcodeUser}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-1">
                <span className="text-[10px] text-hud-muted uppercase">Solved Problems</span>
                {loading ? (
                  <div className="h-9 w-20 rounded bg-white/10 animate-pulse mt-1" />
                ) : (
                  <span className="text-3xl font-extrabold text-white">
                    {lc?.unavailable ? '—' : lc?.solvedCount ?? 0}
                  </span>
                )}
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-1">
                <span className="text-[10px] text-hud-muted uppercase">Active Streak</span>
                {loading ? (
                  <div className="h-8 w-24 rounded bg-white/10 animate-pulse mt-1" />
                ) : (
                  <span className="text-2xl font-extrabold text-accent flex items-center gap-1">
                    <span>{lc?.unavailable ? '—' : `${lc?.streak ?? 0} Days`}</span>
                    <FiZap className="w-4 h-4 text-amber-400 fill-amber-400" />
                  </span>
                )}
                {!loading && !lc?.unavailable && (
                  <span className="text-[10px] text-hud-muted">
                    Best: {lc?.maxStreak ?? 0}d • {lc?.totalActiveDays ?? 0} active days
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-xs text-hud-muted uppercase font-bold">Difficulty Breakdown</span>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold">
                  Easy: {loading ? '…' : lc?.unavailable ? '—' : lc?.easySolved ?? 0}
                </div>
                <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 font-bold">
                  Medium: {loading ? '…' : lc?.unavailable ? '—' : lc?.mediumSolved ?? 0}
                </div>
                <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 font-bold">
                  Hard: {loading ? '…' : lc?.unavailable ? '—' : lc?.hardSolved ?? 0}
                </div>
              </div>
            </div>

            <a
              href={`https://leetcode.com/u/${siteConfig.leetcodeUser}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full text-center py-2.5 rounded-lg bg-white/10 hover:bg-accent hover:text-black transition-all text-xs font-bold text-white mt-auto"
            >
              VERIFY LIVE LEETCODE PROFILE →
            </a>
          </div>

          {/* GitHub Telemetry Card */}
          <div
            data-agent-block="telemetry-github"
            data-agent-role="architect"
            data-agent-action="binding GitHub"
            className="p-8 rounded-2xl bg-surface/70 backdrop-blur-xl border border-surface-border flex flex-col gap-6"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3 text-accent font-bold">
                <FiGithub className="w-5 h-5" />
                <span>GITHUB REPOSITORIES</span>
              </div>
              <div className="flex items-center gap-2">
                {!loading && gh?.unavailable ? (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/15 text-rose-400 border border-rose-500/30">
                    UNREACHABLE
                  </span>
                ) : !loading && gh?.degraded ? (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">
                    PARTIAL
                  </span>
                ) : (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    {loading ? 'SYNCING' : 'LIVE'}
                  </span>
                )}
                <span className="text-xs text-hud-muted">@{siteConfig.githubUser}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-1">
                <span className="text-[10px] text-hud-muted uppercase">Public Repos</span>
                {loading ? (
                  <div className="h-9 w-16 rounded bg-white/10 animate-pulse mt-1" />
                ) : (
                  <span className="text-3xl font-extrabold text-white">
                    {gh?.unavailable ? '—' : gh?.user?.public_repos ?? 0}
                  </span>
                )}
                {!loading && !gh?.unavailable && (
                  <span className="text-[10px] text-hud-muted">
                    {gh?.totalContributions ?? 0} contributions (1y)
                  </span>
                )}
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col gap-1">
                <span className="text-[10px] text-hud-muted uppercase font-bold">Commit Streak</span>
                {loading ? (
                  <div className="h-8 w-24 rounded bg-white/10 animate-pulse mt-1" />
                ) : (
                  <span className="text-2xl font-extrabold text-accent flex items-center gap-1">
                    <span>{gh?.unavailable ? '—' : `${gh?.streak ?? 0} Days`}</span>
                    <FiZap className="w-4 h-4 text-amber-400 fill-amber-400" />
                  </span>
                )}
                {!loading && !gh?.unavailable && (
                  <span className="text-[10px] text-hud-muted">
                    Best (1y): {gh?.longestStreak ?? 0}d
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-xs text-hud-muted uppercase font-bold">Recently Updated Repos</span>
              <div className="flex flex-col gap-2">
                {loading ? (
                  <>
                    <div className="h-10 rounded-lg bg-white/5 animate-pulse" />
                    <div className="h-10 rounded-lg bg-white/5 animate-pulse" />
                    <div className="h-10 rounded-lg bg-white/5 animate-pulse" />
                  </>
                ) : gh?.repos && gh.repos.length > 0 ? (
                  gh.repos.slice(0, 3).map((repo) => (
                    <a
                      key={repo.id}
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-lg bg-white/5 border border-white/5 hover:border-accent/40 flex items-center justify-between text-xs transition-colors group"
                    >
                      <span className="text-white font-bold group-hover:text-accent transition-colors truncate mr-3">
                        {repo.name}
                      </span>
                      <div className="flex items-center gap-3 shrink-0 text-[10px] text-hud-muted">
                        {repo.language && (
                          <span className="text-accent font-semibold">{repo.language}</span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <FiStar className="w-3 h-3 text-amber-400" />
                          {repo.stargazers_count}
                        </span>
                        <FiExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                      </div>
                    </a>
                  ))
                ) : (
                  <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-[11px] text-hud-muted">
                    {gh?.degraded
                      ? 'Repository list temporarily rate-limited by GitHub API. Contribution telemetry active.'
                      : 'No public repositories available right now.'}
                  </div>
                )}
              </div>
            </div>

            <a
              href={`https://github.com/${siteConfig.githubUser}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full text-center py-2.5 rounded-lg bg-white/10 hover:bg-accent hover:text-black transition-all text-xs font-bold text-white mt-auto"
            >
              EXPLORE GITHUB ARCHITECTURE →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
