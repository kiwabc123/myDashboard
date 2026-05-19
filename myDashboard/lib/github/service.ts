import { githubClient, GitHubStats } from './client';
import { GitHubStatsDTO } from './dto/github-stats.dto';
import { GitHubClientError } from './types';

/**
 * GitHub Service Layer
 * Handles business logic, caching, and aggregation
 */
class GitHubService {
  // In-memory cache (would be Redis in production)
  private cache: Map<string, { data: GitHubStatsDTO; timestamp: number }> =
    new Map();

  // Cache duration: 5 minutes
  private readonly CACHE_DURATION_MS = 5 * 60 * 1000;

  /**
   * Get cached data if valid
   */
  private getCachedStats(username: string): GitHubStatsDTO | null {
    const cached = this.cache.get(username);
    if (!cached) return null;

    const now = Date.now();
    if (now - cached.timestamp > this.CACHE_DURATION_MS) {
      this.cache.delete(username);
      return null;
    }

    return cached.data;
  }

  /**
   * Set cache with expiration time
   */
  private setCachedStats(
    username: string,
    data: GitHubStatsDTO
  ): void {
    this.cache.set(username, {
      data,
      timestamp: Date.now(),
    });
  }

  /**
   * Get GitHub stats with caching
   * Returns rate limit info and cache status
   */
  async getStats(username: string): Promise<GitHubStatsDTO> {
    // Check cache first
    const cached = this.getCachedStats(username);
    if (cached) {
      console.log(`[Cache HIT] GitHub stats for ${username}`);
      const expiresAt = new Date(
        cached.cachedAt!.getTime() + this.CACHE_DURATION_MS
      );
      cached.expiresAt = expiresAt;
      return cached;
    }

    console.log(`[Cache MISS] Fetching GitHub stats for ${username}`);

    try {
      const stats = await githubClient.getAllStats(username);

      const cachedAt = new Date();
      const expiresAt = new Date(
        cachedAt.getTime() + this.CACHE_DURATION_MS
      );

      const dto = new GitHubStatsDTO(
        stats.commits,
        stats.prs,
        stats.issues,
        stats.repos,
        stats.user,
        stats.rateLimit,
        cachedAt,
        expiresAt
      );

      // Store in cache
      this.setCachedStats(username, dto);

      return dto;
    } catch (error) {
      if (error instanceof GitHubClientError) {
        throw error;
      }
      throw new GitHubClientError(
        `Service error fetching stats for ${username}`,
        'SERVICE_ERROR',
        500
      );
    }
  }

  /**
   * Clear cache for a specific user
   */
  clearCache(username?: string): void {
    if (username) {
      this.cache.delete(username);
      console.log(`[Cache CLEAR] Cleared cache for ${username}`);
    } else {
      this.cache.clear();
      console.log(`[Cache CLEAR] Cleared all cache`);
    }
  }

  /**
   * Get cache stats for monitoring
   */
  getCacheStats() {
    return {
      entries: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }
}

// Export singleton instance
export const githubService = new GitHubService();

/**
 * Legacy wrapper for backwards compatibility
 */
export async function getGitHubStats(username: string): Promise<GitHubStats> {
  const dto = await githubService.getStats(username);
  return {
    commits: dto.commits,
    pullRequests: dto.pullRequests,
    issues: dto.issues,
    repositories: dto.repositories,
    followers: dto.followers,
  };
}
