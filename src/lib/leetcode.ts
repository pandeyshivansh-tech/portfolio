import { computeStreaks, formatUtcDate } from './streak';

export interface LeetCodeStats {
  solvedCount: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  streak: number;
  maxStreak: number;
  totalActiveDays: number;
  unavailable?: boolean;
}

function parseSubmissionCalendar(
  submissionCalendar: string | Record<string, number> | undefined | null,
  activeDates: Set<string>
): void {
  if (!submissionCalendar) return;

  let parsedCalendar: Record<string, number> = {};
  try {
    parsedCalendar = typeof submissionCalendar === 'string'
      ? JSON.parse(submissionCalendar)
      : submissionCalendar;
  } catch {
    return;
  }

  for (const timestamp in parsedCalendar) {
    if (parsedCalendar[timestamp] > 0) {
      const date = new Date(parseInt(timestamp, 10) * 1000);
      if (!Number.isNaN(date.getTime())) {
        activeDates.add(formatUtcDate(date));
      }
    }
  }
}

export function calculateLeetCodeStreak(
  submissionCalendar: string | Record<string, number> | undefined | null
): number {
  const activeDates = new Set<string>();
  parseSubmissionCalendar(submissionCalendar, activeDates);
  const { currentStreak } = computeStreaks(activeDates, { allowLocalAheadDay: false });
  return currentStreak;
}

export async function fetchLeetCodeData(
  username: string = 'itshivanshere',
  forceRefresh = false
): Promise<LeetCodeStats | null> {
  try {
    const currentYear = new Date().getUTCFullYear();
    const isEarlyJanuary = new Date().getUTCMonth() === 0 && new Date().getUTCDate() <= 7;

    const query = `
      query getUserProfile($username: String!, $year: Int${isEarlyJanuary ? ', $prevYear: Int' : ''}) {
        matchedUser(username: $username) {
          submitStats {
            acSubmissionNum {
              difficulty
              count
            }
          }
          userCalendar(year: $year) {
            streak
            totalActiveDays
            submissionCalendar
          }
          ${
            isEarlyJanuary
              ? `prevYearCalendar: userCalendar(year: $prevYear) {
                  submissionCalendar
                }`
              : ''
          }
        }
      }
    `;

    const variables: Record<string, string | number> = { username, year: currentYear };
    if (isEarlyJanuary) {
      variables.prevYear = currentYear - 1;
    }

    const fetchOptions: RequestInit & { next?: { revalidate: number } } = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        Referer: 'https://leetcode.com',
        Origin: 'https://leetcode.com',
      },
      body: JSON.stringify({ query, variables }),
      ...(forceRefresh ? { cache: 'no-store' as const } : { next: { revalidate: 300 } }),
    };

    const res = await fetch('https://leetcode.com/graphql', fetchOptions);
    if (!res.ok) return null;

    const json = await res.json();
    const user = json?.data?.matchedUser;
    if (!user) return null;

    const stats = user.submitStats?.acSubmissionNum || [];
    const all = stats.find((s: { difficulty: string; count: number }) => s.difficulty === 'All')?.count || 0;
    const easy = stats.find((s: { difficulty: string; count: number }) => s.difficulty === 'Easy')?.count || 0;
    const medium = stats.find((s: { difficulty: string; count: number }) => s.difficulty === 'Medium')?.count || 0;
    const hard = stats.find((s: { difficulty: string; count: number }) => s.difficulty === 'Hard')?.count || 0;

    const activeDates = new Set<string>();
    parseSubmissionCalendar(user.userCalendar?.submissionCalendar, activeDates);
    if (user.prevYearCalendar?.submissionCalendar) {
      parseSubmissionCalendar(user.prevYearCalendar.submissionCalendar, activeDates);
    }

    const { currentStreak, longestStreak } = computeStreaks(activeDates, { allowLocalAheadDay: false });
    const maxStreak = Math.max(user.userCalendar?.streak || 0, longestStreak);
    const totalActiveDays = user.userCalendar?.totalActiveDays || activeDates.size;

    return {
      solvedCount: all,
      easySolved: easy,
      mediumSolved: medium,
      hardSolved: hard,
      streak: currentStreak,
      maxStreak,
      totalActiveDays,
    };
  } catch (error) {
    console.error('Error fetching LeetCode data:', error);
    return null;
  }
}
