import { NextResponse } from 'next/server';
import { githubService } from '@/lib/github/service';
import { GitHubClientError } from '@/lib/github/types';

export async function GET() {
  try {
    const username = process.env.NEXT_PUBLIC_GITHUB_USERNAME;

    if (!username) {
      return NextResponse.json(
        { error: 'GitHub username not configured' },
        { status: 400 }
      );
    }

    const stats = await githubService.getStats(username);

    return NextResponse.json(stats.toJSON(), {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60',
      },
    });
  } catch (error) {
    console.error('API Error:', error);

    if (error instanceof GitHubClientError) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
        },
        { status: error.statusCode || 500 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to fetch GitHub stats' },
      { status: 500 }
    );
  }
}
