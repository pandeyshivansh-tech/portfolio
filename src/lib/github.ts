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
  const formatDate = (d: Date) => d.toISOString().split('T')[0];
  const now = new Date();

  // Primary: jogruber GitHub contributions API
  try {
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.contributions) && data.contributions.length > 0) {
        const activeDates = new Set(
          data.contributions
            .filter((c: any) => (c.count && c.count > 0) || (c.level && c.level > 0))
            .map((c: any) => c.date)
        );

        let currentDate = new Date(now);
        let todayStr = formatDate(currentDate);

        if (!activeDates.has(todayStr)) {
          const yesterday = new Date(now);
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayStr = formatDate(yesterday);
          if (activeDates.has(yesterdayStr)) {
            currentDate = yesterday;
          }
        }

        let streak = 0;
        while (true) {
          const dateStr = formatDate(currentDate);
          if (activeDates.has(dateStr)) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
          } else {
            break;
          }
        }
        if (streak > 0) return streak;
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

      let currentDate = new Date(now);
      let todayStr = formatDate(currentDate);

      if (!activeDates.has(todayStr)) {
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = formatDate(yesterday);
        if (activeDates.has(yesterdayStr)) {
          currentDate = yesterday;
        }
      }

      let streak = 0;
      while (true) {
        const dateStr = formatDate(currentDate);
        if (activeDates.has(dateStr)) {
          streak++;
          currentDate.setDate(currentDate.getDate() - 1);
        } else {
          break;
        }
      }
      if (streak > 0) return streak;
    }
  } catch (err) {
    console.error('Error fetching streak via GitHub HTML:', err);
  }

  return 0;
}
