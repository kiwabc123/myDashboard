/**
 * GitHub API Response Types and Interfaces
 */

export interface GitHubUser {
  username: string;
  followers: number;
}

export interface GitHubRepositories {
  total: number;
}

export interface GitHubSearchResult {
  totalCount: number;
}

export interface RateLimitInfo {
  remaining: number;
  limit: number;
  resetAt: Date;
}

export interface GitHubStatsResponse {
  commits: number;
  pullRequests: number;
  issues: number;
  repositories: number;
  followers: number;
  rateLimit: RateLimitInfo;
  cachedAt?: Date;
  expiresAt?: Date;
}

export class GitHubClientError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message);
    this.name = 'GitHubClientError';
  }
}
