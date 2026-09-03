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
}

export async function fetchGitHubUserData(username: string = 'pandeyshivansh-tech') {
  try {
    const userRes = await fetch(`https://api.github.com/users/${username}`, {
      cache: 'no-store',
    });
    if (!userRes.ok) return null;
    const user: GitHubUser = await userRes.json();

    const reposRes = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, {
      cache: 'no-store',
    });
    const repos: GitHubRepo[] = reposRes.ok ? await reposRes.json() : [];

    const streak = await calculateGitHubStreak(username);

    return { user, repos, streak };
  } catch (error) {
    console.error('Error fetching GitHub data:', error);
    return null;
  }
}

async function calculateGitHubStreak(username: string): Promise<number> {
  const toUtcDateStr = (d: Date) => {
    const year = d.getUTCFullYear();
    const month = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const toLocalDateStr = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const now = new Date();
  const todayUtc = toUtcDateStr(now);
  const todayLocal = toLocalDateStr(now);

  const yesterdayUtcObj = new Date(now);
  yesterdayUtcObj.setUTCDate(yesterdayUtcObj.getUTCDate() - 1);
  const yesterdayUtc = toUtcDateStr(yesterdayUtcObj);

  const yesterdayLocalObj = new Date(now);
  yesterdayLocalObj.setDate(yesterdayLocalObj.getDate() - 1);
  const yesterdayLocal = toLocalDateStr(yesterdayLocalObj);

  const computeStreakFromDates = (activeDates: Set<string>): number => {
    let startDate: Date | null = null;
    if (activeDates.has(todayUtc) || activeDates.has(todayLocal)) {
      startDate = new Date(now);
    } else if (activeDates.has(yesterdayUtc) || activeDates.has(yesterdayLocal)) {
      startDate = new Date(now);
      startDate.setUTCDate(startDate.getUTCDate() - 1);
    } else {
      return 0;
    }

    let streak = 0;
    const checkDate = new Date(startDate);
    while (true) {
      const checkUtcStr = toUtcDateStr(checkDate);
      const checkLocalStr = toLocalDateStr(checkDate);
      if (activeDates.has(checkUtcStr) || activeDates.has(checkLocalStr)) {
        streak++;
        checkDate.setUTCDate(checkDate.getUTCDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  // Primary: jogruber GitHub contributions API
  try {
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.contributions) && data.contributions.length > 0) {
        const activeDates = new Set<string>(
          data.contributions
            .filter((c: any) => (c.count && c.count > 0) || (c.level && c.level > 0))
            .map((c: any) => c.date)
        );
        return computeStreakFromDates(activeDates);
      }
    }
  } catch (err) {
    console.error('Error fetching streak via jogruber API:', err);
  }

  // Fallback: Official GitHub contributions HTML
  try {
    const res = await fetch(`https://github.com/users/${username}/contributions`, {
      cache: 'no-store',
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (res.ok) {
      const html = await res.text();
      const activeDates = new Set<string>();
      const regex = /data-date="(\d{4}-\d{2}-\d{2})".*?data-level="(\d+)"/g;
      let match;
      while ((match = regex.exec(html)) !== null) {
        if (parseInt(match[2], 10) > 0) {
          activeDates.add(match[1]);
        }
      }
      return computeStreakFromDates(activeDates);
    }
  } catch (err) {
    console.error('Error fetching streak via GitHub HTML:', err);
  }

  return 0;
}
