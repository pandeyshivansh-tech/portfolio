import { NextRequest, NextResponse } from 'next/server';
import { fetchLeetCodeData } from '@/lib/leetcode';
import { siteConfig } from '@/content/config';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const forceRefresh = request.nextUrl.searchParams.get('refresh') === '1';
  const data = await fetchLeetCodeData(siteConfig.leetcodeUser || 'itshivanshere', forceRefresh);
  if (!data) {
    return NextResponse.json({
      solvedCount: 0,
      easySolved: 0,
      mediumSolved: 0,
      hardSolved: 0,
      streak: 0,
      maxStreak: 0,
      totalActiveDays: 0,
      unavailable: true,
    });
  }
  return NextResponse.json(data);
}
