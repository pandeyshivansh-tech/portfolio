import { NextRequest, NextResponse } from 'next/server';
import { fetchGitHubUserData } from '@/lib/github';
import { siteConfig } from '@/content/config';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const forceRefresh = request.nextUrl.searchParams.get('refresh') === '1';
  const data = await fetchGitHubUserData(siteConfig.githubUser || 'pandeyshivansh-tech', forceRefresh);
  if (!data) {
    return NextResponse.json(
      {
        user: { public_repos: 0, followers: 0 },
        repos: [],
        streak: 0,
        longestStreak: 0,
        totalContributions: 0,
        unavailable: true,
      },
      { status: 200 }
    );
  }
  return NextResponse.json(data);
}
