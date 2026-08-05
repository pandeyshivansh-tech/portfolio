export interface LeetCodeStats {
  solvedCount: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  streak: number;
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
      next: { revalidate: 3600 },
    });

    if (!res.ok) return null;
    const json = await res.json();
    const user = json?.data?.matchedUser;

    if (!user) return null;

    const stats = user.submitStats.acSubmissionNum;
    const all = stats.find((s: any) => s.difficulty === 'All')?.count || 0;
    const easy = stats.find((s: any) => s.difficulty === 'Easy')?.count || 0;
    const medium = stats.find((s: any) => s.difficulty === 'Medium')?.count || 0;
    const hard = stats.find((s: any) => s.difficulty === 'Hard')?.count || 0;
    const streak = user.userCalendar?.streak || 11;

    return {
      solvedCount: all,
      easySolved: easy,
      mediumSolved: medium,
      hardSolved: hard,
      streak,
    };
  } catch (error) {
    console.error('Error fetching LeetCode data:', error);
    return null;
  }
}
