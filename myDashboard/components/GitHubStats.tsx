'use client';

import { useState, useEffect } from 'react';

interface RateLimit {
  remaining: number;
  limit: number;
  resetAt: string;
}

interface GitHubStatsData {
  commits: number;
  pullRequests: number;
  issues: number;
  repositories: number;
  followers: number;
  rateLimit?: RateLimit;
  cachedAt?: string;
  expiresAt?: string;
}

export function GitHubStats() {
  const [stats, setStats] = useState<GitHubStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/github/stats');
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.error || 'Failed to fetch GitHub stats'
          );
        }
        const data = await response.json();
        setStats(data);
        setFromCache(!!data.cachedAt);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading)
    return (
      <div className="card">
        <p className="text-slate-400">Loading GitHub stats...</p>
      </div>
    );
  if (error)
    return (
      <div className="card">
        <p className="text-red-400">Error: {error}</p>
      </div>
    );
  if (!stats)
    return (
      <div className="card">
        <p className="text-slate-400">No data available</p>
      </div>
    );

  const rateLimitPercentage = stats.rateLimit
    ? Math.round(
        (stats.rateLimit.remaining / stats.rateLimit.limit) * 100
      )
    : 0;

  const isLowRateLimit = rateLimitPercentage < 20;

  return (
    <div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="card-title text-base">📊 Commits</div>
          <div className="stat-value">{stats.commits}</div>
          <div className="stat-label">Today</div>
        </div>
        <div className="card">
          <div className="card-title text-base">📝 Pull Requests</div>
          <div className="stat-value">{stats.pullRequests}</div>
          <div className="stat-label">Open</div>
        </div>
        <div className="card">
          <div className="card-title text-base">⚠️ Issues</div>
          <div className="stat-value">{stats.issues}</div>
          <div className="stat-label">Open</div>
        </div>
      </div>

      {/* Rate Limit Info */}
      {stats.rateLimit && (
        <div
          className={`mt-4 card ${isLowRateLimit ? 'border-orange-600 bg-orange-950/20' : ''}`}
        >
          <div className="flex justify-between items-center">
            <div>
              <div className="card-title text-sm">🔄 API Rate Limit</div>
              <div className="text-sm text-slate-400 mt-1">
                {stats.rateLimit.remaining} / {stats.rateLimit.limit} requests
              </div>
            </div>
            <div
              className={`text-right ${isLowRateLimit ? 'text-orange-400' : 'text-green-400'}`}
            >
              <div className="stat-value text-2xl">{rateLimitPercentage}%</div>
              <div className="text-xs text-slate-500 mt-1">
                Reset:{' '}
                {new Date(stats.rateLimit.resetAt).toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cache Status */}
      {stats.cachedAt && (
        <div className="mt-2 text-xs text-slate-500 text-center">
          {fromCache && '⚡ Cached'}{' '}
          {stats.expiresAt &&
            `• Expires in ${Math.round((new Date(stats.expiresAt).getTime() - new Date().getTime()) / 1000 / 60)} min`}
        </div>
      )}
    </div>
  );
}
