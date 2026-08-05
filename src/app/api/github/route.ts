import { NextResponse } from 'next/server';
import { fetchGitHubUserData } from '@/lib/github';

export const dynamic = 'force-dynamic';

export async function GET() {
  const data = await fetchGitHubUserData('pandeyshivansh-tech');
  if (!data) {
    return NextResponse.json({ error: 'Failed to fetch GitHub data' }, { status: 500 });
  }
  return NextResponse.json(data);
}
