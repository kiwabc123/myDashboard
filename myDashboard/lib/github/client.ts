import { Octokit } from '@octokit/rest';
import { GitHubClientError, RateLimitInfo } from './types';

/**
 * GitHub API Client Layer
 * Handles low-level API communication with proper authentication
 */
class GitHubClient {
  private octokit: Octokit;

  constructor() {
    const token = process.env.NEXT_PUBLIC_GITHUB_TOKEN;
    if (!token) {
      console.warn(
        'Warning: NEXT_PUBLIC_GITHUB_TOKEN not set. GitHub API requests will have lower rate limits.'
      );
    }

    this.octokit = new Octokit({
      auth: token,
    });
  }

  /**
   * Extract rate limit info from response headers
   */
  private extractRateLimit(headers: Record<string, any>): RateLimitInfo {
    const remaining = parseInt(headers['x-ratelimit-remaining'] ?? '60', 10);
    const limit = parseInt(headers['x-ratelimit-limit'] ?? '60', 10);
    const resetTimestamp = parseInt(headers['x-ratelimit-reset'] ?? '0', 10);
    
    console.log('[GitHub Client] Rate limit headers:', {
      'x-ratelimit-remaining': headers['x-ratelimit-remaining'],
      'x-ratelimit-limit': headers['x-ratelimit-limit'],
      'x-ratelimit-reset': headers['x-ratelimit-reset'],
      remaining,
      limit,
      resetTimestamp,
    });

    return {
      remaining,
      limit,
      resetAt: new Date(resetTimestamp * 1000),
    };
  }

  /**
   * Fetch user profile with rate limit info
   */
  async getUser(username: string) {
    try {
      const response = await this.octokit.rest.users.getByUsername({
        username,
      });
      const followers = response.data.followers ?? 0;
      console.log('[GitHub Client] User response:', {
        login: response.data.login,
        followers,
        public_repos: response.data.public_repos,
        full_data: JSON.stringify({
          followers: response.data.followers,
          public_repos: response.data.public_repos,
          public_gists: response.data.public_gists,
        }),
      });
      return {
        followers,
        rateLimit: this.extractRateLimit(response.headers),
      };
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error(`[GitHub Client] Failed to fetch user ${username}:`, errMsg);
      throw new GitHubClientError(
        `Failed to fetch user ${username}: ${errMsg}`,
        'USER_FETCH_ERROR',
        error instanceof Error && 'status' in error ? (error as any).status : 500
      );
    }
  }

  /**
   * Fetch repositories with pagination (per_page: 100)
   */
  async getRepositories(username: string) {
    try {
      const response = await this.octokit.rest.repos.listForUser({
        username,
        per_page: 100,
      });
      return {
        total: response.data.length ?? 0,
        rateLimit: this.extractRateLimit(response.headers),
      };
    } catch (error) {
      throw new GitHubClientError(
        `Failed to fetch repositories for ${username}`,
        'REPOS_FETCH_ERROR',
        error instanceof Error ? undefined : 500
      );
    }
  }

  /**
   * Search all commits by author
   */
  async getCommitsToday(username: string) {
    try {
      // Search all commits by author (no date filter) for comprehensive stats
      const query = `author:${username}`;
      console.log('[GitHub Client] Fetching commits with query:', query);
      const response = await this.octokit.rest.search.commits({
        q: query,
      });
      const totalCount = response.data.total_count ?? 0;
      console.log('[GitHub Client] Commits response:', {
        query,
        total_count: totalCount,
        items_count: response.data.items?.length ?? 0,
        full_response: JSON.stringify({
          total_count: response.data.total_count,
          incomplete_results: response.data.incomplete_results,
          items_length: response.data.items?.length ?? 0,
        }),
      });
      return {
        total: totalCount,
        rateLimit: this.extractRateLimit(response.headers),
      };
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error('[GitHub Client] Commits fetch failed:', errMsg);
      throw new GitHubClientError(
        `Failed to fetch commits for ${username}`,
        'COMMITS_FETCH_ERROR',
        error instanceof Error ? undefined : 500
      );
    }
  }

  /**
   * Search all pull requests by author
   */
  async getOpenPullRequests(username: string) {
    try {
      // Search all PRs by author (no date filter) for comprehensive stats
      const query = `is:pr author:${username}`;
      console.log('[GitHub Client] Fetching PRs with query:', query);
      const response =
        await this.octokit.rest.search.issuesAndPullRequests({
          q: query,
        });
      const totalCount = response.data.total_count ?? 0;
      console.log('[GitHub Client] PRs response:', {
        query,
        total_count: totalCount,
        items_count: response.data.items?.length ?? 0,
        full_response: JSON.stringify({
          total_count: response.data.total_count,
          incomplete_results: response.data.incomplete_results,
          items_length: response.data.items?.length ?? 0,
        }),
      });
      return {
        total: totalCount,
        rateLimit: this.extractRateLimit(response.headers),
      };
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error('[GitHub Client] PRs fetch failed:', errMsg);
      throw new GitHubClientError(
        `Failed to fetch PRs for ${username}`,
        'PRS_FETCH_ERROR',
        error instanceof Error ? undefined : 500
      );
    }
  }

  /**
   * Search all issues by author
   */
  async getOpenIssues(username: string) {
    try {
      // Search all issues by author (no date filter) for comprehensive stats
      const query = `is:issue author:${username}`;
      console.log('[GitHub Client] Fetching issues with query:', query);
      const response =
        await this.octokit.rest.search.issuesAndPullRequests({
          q: query,
        });
      const totalCount = response.data.total_count ?? 0;
      console.log('[GitHub Client] Issues response:', {
        query,
        total_count: totalCount,
        items_count: response.data.items?.length ?? 0,
        full_response: JSON.stringify({
          total_count: response.data.total_count,
          incomplete_results: response.data.incomplete_results,
          items_length: response.data.items?.length ?? 0,
        }),
      });
      return {
        total: totalCount,
        rateLimit: this.extractRateLimit(response.headers),
      };
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error('[GitHub Client] Issues fetch failed:', errMsg);
      throw new GitHubClientError(
        `Failed to fetch issues for ${username}`,
        'ISSUES_FETCH_ERROR',
        error instanceof Error ? undefined : 500
      );
    }
  }

  /**
   * Fetch all stats in parallel for better performance
   */
  async getAllStats(username: string) {
    console.log(`[GitHub Client] Starting getAllStats for ${username}`);
    try {
      console.log('[GitHub Client] Making parallel API requests...');
      const promises = [
        this.getUser(username),
        this.getRepositories(username),
        this.getCommitsToday(username),
        this.getOpenPullRequests(username),
        this.getOpenIssues(username),
      ];

      const results = await Promise.allSettled(promises);
      console.log('[GitHub Client] API requests completed');
      
      // Check for failures
      const failures = results
        .map((r, i) => {
          if (r.status === 'rejected') {
            const reason = r.reason instanceof Error ? r.reason.message : String(r.reason);
            const stepNames = ['user', 'repos', 'commits', 'prs', 'issues'];
            const failMsg = `${stepNames[i]}: ${reason}`;
            console.error(`[GitHub Client] Step failed - ${failMsg}`);
            return failMsg;
          }
          return null;
        })
        .filter(Boolean);

      if (failures.length > 0) {
        const errorMsg = `GitHub API calls failed: ${failures.join('; ')}`;
        console.error(`[GitHub Client] ${errorMsg}`);
        throw new Error(errorMsg);
      }

      const [userResult, reposResult, commitsResult, prsResult, issuesResult] = results.map(
        (r) => (r.status === 'fulfilled' ? r.value : null)
      ) as any[];

      console.log('[GitHub Client] Results:');
      console.log('  userResult:', userResult ? 'OK' : 'NULL');
      console.log('  reposResult:', reposResult ? 'OK' : 'NULL');
      console.log('  commitsResult:', commitsResult ? 'OK' : 'NULL');
      console.log('  prsResult:', prsResult ? 'OK' : 'NULL');
      console.log('  issuesResult:', issuesResult ? 'OK' : 'NULL');

      if (!userResult || !reposResult || !commitsResult || !prsResult || !issuesResult) {
        const errorMsg = 'One or more GitHub API calls failed (null results)';
        console.error(`[GitHub Client] ${errorMsg}`);
        throw new Error(errorMsg);
      }

      // Validate rateLimit exists and log them
      const allResults = [userResult, reposResult, commitsResult, prsResult, issuesResult];
      const rateLimits = allResults.map((result, index) => {
        const names = ['user', 'repos', 'commits', 'prs', 'issues'];
        if (!result || !result.rateLimit) {
          console.error(`[GitHub Client] ${names[index]} has no rateLimit:`, result);
          return null;
        }
        console.log(`[GitHub Client] ${names[index]} rateLimit:`, {
          remaining: result.rateLimit.remaining,
          limit: result.rateLimit.limit,
          resetAt: result.rateLimit.resetAt?.toISOString(),
        });
        return result.rateLimit;
      });

      // Check for any null rateLimits
      const nullRateLimits = rateLimits.filter(r => r === null);
      if (nullRateLimits.length > 0) {
        throw new Error(`${nullRateLimits.length} results have missing rateLimit`);
      }

      // Use the most conservative rate limit across all requests
      console.log('[GitHub Client] About to reduce rateLimits, count:', rateLimits.length);
      console.log('[GitHub Client] rateLimits content:', JSON.stringify(rateLimits.map(rl => ({
        remaining: rl?.remaining,
        limit: rl?.limit,
        resetAt: rl?.resetAt?.toISOString(),
      }))));

      let rateLimit: RateLimitInfo | undefined;
      try {
        rateLimit = (rateLimits as RateLimitInfo[]).reduce((min, current) => {
          console.log('[GitHub Client] Comparing:', { minRemaining: min.remaining, currentRemaining: current.remaining });
          if (current.remaining < min.remaining) {
            return current;
          }
          return min;
        });
      } catch (reduceErr) {
        console.error('[GitHub Client] Error in reduce:', reduceErr);
        throw reduceErr;
      }

      if (!rateLimit) {
        throw new Error('Rate limit is undefined after reduce');
      }

      console.log('[GitHub Client] Final rateLimit:', {
        remaining: rateLimit.remaining,
        limit: rateLimit.limit,
        resetAt: rateLimit.resetAt?.toISOString(),
      });

      console.log('[GitHub Client] getAllStats completed successfully');
      return {
        user: userResult.followers,
        repos: reposResult.total,
        commits: commitsResult.total,
        prs: prsResult.total,
        issues: issuesResult.total,
        rateLimit,
      };
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error('[GitHub Client] getAllStats failed:', errMsg);
      throw new GitHubClientError(
        `Failed to fetch GitHub stats: ${errMsg}`,
        'UNKNOWN_ERROR',
        500
      );
    }
  }
}

// Export singleton instance
export const githubClient = new GitHubClient();

/**
 * Legacy export for backwards compatibility
 */
export interface GitHubStats {
  commits: number;
  pullRequests: number;
  issues: number;
  repositories: number;
  followers: number;
}

export interface CommitData {
  date: string;
  count: number;
}

/**
 * Fetch GitHub user stats (legacy function, use githubClient directly)
 */
export async function getGitHubStats(username: string): Promise<GitHubStats> {
  try {
    const stats = await githubClient.getAllStats(username);
    return {
      commits: stats.commits,
      pullRequests: stats.prs,
      issues: stats.issues,
      repositories: stats.repos,
      followers: stats.user,
    };
  } catch (error) {
    console.error('Error fetching GitHub stats:', error);
    throw error;
  }
}

/**
 * Get recent commits for today (legacy function)
 */
export async function getTodayCommits(username: string) {
  try {
    const stats = await githubClient.getAllStats(username);
    return {
      today: stats.commits,
    };
  } catch (error) {
    console.error('Error fetching today commits:', error);
    return { today: 0 };
  }
}

/**
 * Get recent pull requests (legacy function)
 */
export async function getRecentPullRequests(username: string) {
  try {
    const stats = await githubClient.getAllStats(username);
    return {
      recent: stats.prs,
    };
  } catch (error) {
    console.error('Error fetching PRs:', error);
    return { recent: 0 };
  }
}
