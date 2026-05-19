'use client';

import { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface TimeEntry {
  language: string;
  hours: number;
  percentage: number;
}

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];

export function CodingTime() {
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([
    // { language: 'React', hours: 2.4, percentage: 40 },
    // { language: '.NET', hours: 1.8, percentage: 30 },
    // { language: 'TypeScript', hours: 1.2, percentage: 20 },
    // { language: 'SQL', hours: 0.6, percentage: 10 },
  ]);

  const [newLanguage, setNewLanguage] = useState('');
  const [newHours, setNewHours] = useState('');

  const addEntry = () => {
    if (newLanguage.trim() && parseFloat(newHours) > 0) {
      const hours = parseFloat(newHours);
      const totalHours = timeEntries.reduce((sum, e) => sum + e.hours, 0) + hours;

      const newEntries = [...timeEntries, {
        language: newLanguage,
        hours,
        percentage: Math.round((hours / totalHours) * 100),
      }].sort((a, b) => b.hours - a.hours);

      // Recalculate percentages
      const total = newEntries.reduce((sum, entry) => sum + entry.hours, 0);
      setTimeEntries(newEntries.map(entry => ({
        ...entry,
        percentage: Math.round((entry.hours / total) * 100),
      })));

      setNewLanguage('');
      setNewHours('');
    }
  };

  const chartData = timeEntries.map(e => ({
    name: e.language,
    value: e.hours,
  }));

  return (
    <div className="card overflow-hidden">
      <h2 className="card-title">⏱ Coding Time</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-x-hidden">
        <div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name} ${value}h`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {timeEntries.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value}h`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div>
          <div className="space-y-3">
            {timeEntries.map((entry, idx) => (
              <div key={entry.language} className="flex items-center justify-between p-3 bg-slate-800 rounded">
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  />
                  <span className="text-slate-200">{entry.language}</span>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-blue-400">{entry.hours}h</div>
                  <div className="text-xs text-slate-400">{entry.percentage}%</div>
                </div>
              </div>
            ))}

            <div className="flex flex-col sm:flex-row gap-2 mt-4 pt-4 border-t border-slate-700">
              <input
                type="text"
                value={newLanguage}
                onChange={(e) => setNewLanguage(e.target.value)}
                placeholder="Language..."
                className="input flex-1 min-w-0"
              />
              <input
                type="number"
                value={newHours}
                onChange={(e) => setNewHours(e.target.value)}
                placeholder="Hours"
                step="0.5"
                min="0"
                className="input w-20 sm:w-24"
              />
              <button onClick={addEntry} className="button flex-shrink-0 whitespace-nowrap">
                Log
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
