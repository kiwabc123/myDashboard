import { TodaysFocus } from '@/components/TodaysFocus';
import { GitHubStats } from '@/components/GitHubStats';
import { CodingTime } from '@/components/CodingTime';
import { AISummary } from '@/components/AISummary';

export default function Dashboard() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">👨‍💻 Dev Productivity Dashboard</h1>
        <p className="text-slate-400">Track your daily progress and coding metrics</p>
      </div>

      {/* Today's Focus */}
      <TodaysFocus />

      {/* GitHub Stats */}
      <div>
        <h2 className="text-2xl font-semibold mb-4 text-slate-100">📊 GitHub Activity</h2>
        <GitHubStats />
      </div>

      {/* Coding Time & AI Summary */}
      <div className="grid md:grid-cols-2 gap-8">
        <CodingTime />
        <AISummary />
      </div>

      {/* Footer */}
      <div className="text-center text-slate-500 text-sm py-8">
        <p>Last updated: {new Date().toLocaleString()}</p>
        <p className="mt-2">🔄 Refresh the page to update GitHub stats</p>
      </div>
    </div>
  );
}
