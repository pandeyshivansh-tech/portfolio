import { NextResponse } from 'next/server';
import { fetchLeetCodeData } from '@/lib/leetcode';
import { siteConfig } from '@/content/config';

export const dynamic = 'force-dynamic';

export async function GET() {
  const data = await fetchLeetCodeData(siteConfig.leetcodeUser || 'itshivanshere');
  if (!data) {
    // Fallback data if LeetCode GraphQL is temporarily unreachable
    return NextResponse.json({
      solvedCount: 0,
      easySolved: 0,
      mediumSolved: 0,
      hardSolved: 0,
      streak: 0,
      maxStreak: 0,
      totalActiveDays: 0,
    });
  }
  return NextResponse.json(data);
}

