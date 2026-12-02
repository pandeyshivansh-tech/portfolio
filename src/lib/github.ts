import { computeStreaks } from './streak';

export interface GitHubUser {
  login: string;
  name: string;
  avatar_url: string;
  bio: string;
  public_repos: number;
  followers: number;
  following: number;
}

export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  topics: string[];
  updated_at: string;
  fork?: boolean;
}

export interface GitHubTelemetryData {
  user: GitHubUser;
  repos: GitHubRepo[];
  streak: number;
  longestStreak: number;
  totalContributions: number;
  degraded?: boolean;
}

interface ContributionSummary {
  streak: number;
  longestStreak: number;
  totalContributions: number;
}

function buildGitHubHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'shivansh-pandey-portfolio/2.0',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

export async function fetchGitHubUserData(
  username: string = 'pandeyshivansh-tech',
  forceRefresh = false
): Promise<GitHubTelemetryData | null> {
  const fetchOptions: RequestInit & { next?: { revalidate: number } } = forceRefresh
    ? { cache: 'no-store', headers: buildGitHubHeaders() }
    : { next: { revalidate: 300 }, headers: buildGitHubHeaders() };

  try {
    const [userRes, reposRes, contribSummary] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`, fetchOptions),
      fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, fetchOptions),
      fetchGitHubContributions(username, forceRefresh),
    ]);

    const user: GitHubUser | null = userRes.ok ? await userRes.json() : null;
    const rawRepos: GitHubRepo[] = reposRes.ok ? await reposRes.json() : [];

    // Prefer non-fork repositories sorted by most recently pushed/updated
    const repos = Array.isArray(rawRepos)
      ? rawRepos
          .filter((r) => !r.fork)
          .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
      : [];

    if (!user) {
      // Fallback: if GitHub REST API is rate-limited, still surface contribution streak & profile fallback
      const scrapedRepoCount = await fetchRepoCountFallback(username, forceRefresh);
      if (contribSummary.totalContributions > 0 || scrapedRepoCount !== null) {
        return {
          user: {
            login: username,
            name: username,
            avatar_url: '',
            bio: '',
            public_repos: scrapedRepoCount ?? 0,
            followers: 0,
            following: 0,
          },
          repos: [],
          streak: contribSummary.streak,
          longestStreak: contribSummary.longestStreak,
          totalContributions: contribSummary.totalContributions,
          degraded: true,
        };
      }
      return null;
    }

    return {
      user,
      repos,
      streak: contribSummary.streak,
      longestStreak: contribSummary.longestStreak,
      totalContributions: contribSummary.totalContributions,
      degraded: !reposRes.ok,
    };
  } catch (error) {
    console.error('Error fetching GitHub data:', error);
    return null;
  }
}

async function fetchRepoCountFallback(username: string, forceRefresh: boolean): Promise<number | null> {
  try {
    const res = await fetch(`https://github.com/${username}`, {
      ...(forceRefresh ? { cache: 'no-store' as const } : { next: { revalidate: 300 } }),
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (!res.ok) return null;
    const html = await res.text();
    const match = html.match(/Repositories[\s\S]{0,200}?Counter[^>]*>(\d+)</i);
    return match ? parseInt(match[1], 10) : null;
  } catch {
    return null;
  }
}

async function fetchGitHubContributions(username: string, forceRefresh: boolean): Promise<ContributionSummary> {
  const cacheOpt = forceRefresh ? { cache: 'no-store' as const } : { next: { revalidate: 300 } };

  // Primary: jogruber GitHub contributions API
  try {
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`, cacheOpt);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.contributions) && data.contributions.length > 0) {
        const activeDates = new Set<string>();
        let total = 0;

        for (const c of data.contributions) {
          const count = typeof c.count === 'number' ? c.count : 0;
          const level = typeof c.level === 'number' ? c.level : 0;
          total += count;
          if (count > 0 || level > 0) {
            activeDates.add(c.date);
          }
        }

        const { currentStreak, longestStreak } = computeStreaks(activeDates, { allowLocalAheadDay: true });
        return {
          streak: currentStreak,
          longestStreak,
          totalContributions: data.total?.lastYear ?? total,
        };
      }
    }
  } catch (err) {
    console.error('Error fetching streak via jogruber API:', err);
  }

  // Fallback: Official GitHub contributions HTML (handles attributes in any order)
  try {
    const res = await fetch(`https://github.com/users/${username}/contributions`, {
      ...cacheOpt,
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (res.ok) {
      const html = await res.text();
      const activeDates = new Set<string>();
      const cellRegex = /<td\b[^>]*>/g;
      let cellMatch;
      while ((cellMatch = cellRegex.exec(html)) !== null) {
        const tag = cellMatch[0];
        const dateMatch = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/);
        const levelMatch = tag.match(/data-level="(\d+)"/);
        if (dateMatch && levelMatch && parseInt(levelMatch[1], 10) > 0) {
          activeDates.add(dateMatch[1]);
        }
      }

      const headingMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
      const totalContributions = headingMatch ? parseInt(headingMatch[1].replace(/,/g, ''), 10) : activeDates.size;

      const { currentStreak, longestStreak } = computeStreaks(activeDates, { allowLocalAheadDay: true });
      return { streak: currentStreak, longestStreak, totalContributions };
    }
  } catch (err) {
    console.error('Error fetching streak via GitHub HTML:', err);
  }

  return { streak: 0, longestStreak: 0, totalContributions: 0 };
}
