export interface LeetCodeStats {
  solvedCount: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  streak: number;
  maxStreak?: number;
  totalActiveDays?: number;
}

export function calculateLeetCodeStreak(submissionCalendar: string | Record<string, number> | undefined | null): number {
  if (!submissionCalendar) return 0;

  let parsedCalendar: Record<string, number> = {};
  try {
    parsedCalendar = typeof submissionCalendar === 'string'
      ? JSON.parse(submissionCalendar)
      : submissionCalendar;
  } catch {
    return 0;
  }

  const activeDates = new Set<string>();
  for (const timestamp in parsedCalendar) {
    if (parsedCalendar[timestamp] > 0) {
      const date = new Date(parseInt(timestamp, 10) * 1000);
      const utcDateStr = date.toISOString().split('T')[0];
      activeDates.add(utcDateStr);
    }
  }

  if (activeDates.size === 0) return 0;

  const now = new Date();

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

  const todayUtc = toUtcDateStr(now);
  const todayLocal = toLocalDateStr(now);

  const yesterdayUtcObj = new Date(now);
  yesterdayUtcObj.setUTCDate(yesterdayUtcObj.getUTCDate() - 1);
  const yesterdayUtc = toUtcDateStr(yesterdayUtcObj);

  const yesterdayLocalObj = new Date(now);
  yesterdayLocalObj.setDate(yesterdayLocalObj.getDate() - 1);
  const yesterdayLocal = toLocalDateStr(yesterdayLocalObj);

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
}

export async function fetchLeetCodeData(username: string = 'itshivanshere'): Promise<LeetCodeStats | null> {
  try {
    const query = `
      query getUserProfile($username: String!) {
        matchedUser(username: $username) {
          submitStats {
            acSubmissionNum {
              difficulty
              count
            }
          }
          userCalendar {
            streak
            totalActiveDays
            submissionCalendar
          }
        }
      }
    `;

    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      },
      body: JSON.stringify({ query, variables: { username } }),
      cache: 'no-store',
    });

    if (!res.ok) return null;
    const json = await res.json();
    const user = json?.data?.matchedUser;

    if (!user) return null;

    const stats = user.submitStats?.acSubmissionNum || [];
    const all = stats.find((s: any) => s.difficulty === 'All')?.count || 0;
    const easy = stats.find((s: any) => s.difficulty === 'Easy')?.count || 0;
    const medium = stats.find((s: any) => s.difficulty === 'Medium')?.count || 0;
    const hard = stats.find((s: any) => s.difficulty === 'Hard')?.count || 0;
    const activeStreak = calculateLeetCodeStreak(user.userCalendar?.submissionCalendar);
    const maxStreak = user.userCalendar?.streak || 0;
    const totalActiveDays = user.userCalendar?.totalActiveDays || 0;

    return {
      solvedCount: all,
      easySolved: easy,
      mediumSolved: medium,
      hardSolved: hard,
      streak: activeStreak,
      maxStreak,
      totalActiveDays,
    };
  } catch (error) {
    console.error('Error fetching LeetCode data:', error);
    return null;
  }
}
