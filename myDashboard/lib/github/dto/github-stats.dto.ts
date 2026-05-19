import { GitHubStatsResponse } from '../types';

/**
 * Data Transfer Object for GitHub Stats
 * Clean, serializable response for API and frontend
 */
export class GitHubStatsDTO implements GitHubStatsResponse {
  constructor(
    public commits: number,
    public pullRequests: number,
    public issues: number,
    public repositories: number,
    public followers: number,
    public rateLimit: {
      remaining: number;
      limit: number;
      resetAt: Date;
    },
    public cachedAt?: Date,
    public expiresAt?: Date
  ) {}

  /**
   * Serialize to JSON, converting dates to ISO strings
   */
  toJSON() {
    return {
      commits: this.commits,
      pullRequests: this.pullRequests,
      issues: this.issues,
      repositories: this.repositories,
      followers: this.followers,
      rateLimit: {
        remaining: this.rateLimit.remaining,
        limit: this.rateLimit.limit,
        resetAt: this.rateLimit.resetAt.toISOString(),
      },
      cachedAt: this.cachedAt?.toISOString(),
      expiresAt: this.expiresAt?.toISOString(),
    };
  }

  /**
   * Check if cache is still valid
   */
  isExpired(): boolean {
    if (!this.expiresAt) return true;
    return new Date() > this.expiresAt;
  }
}
