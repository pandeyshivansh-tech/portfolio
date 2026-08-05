import { NextResponse } from 'next/server';
import { fetchLeetCodeData } from '@/lib/leetcode';

export const dynamic = 'force-dynamic';

export async function GET() {
  const data = await fetchLeetCodeData('itshivanshere');
  if (!data) {
    // Fallback data if LeetCode GraphQL is temporarily unreachable
    return NextResponse.json({
      solvedCount: 39,
      easySolved: 32,
      mediumSolved: 7,
      hardSolved: 0,
      ranking: 3220270,
    });
  }
  return NextResponse.json(data);
}
