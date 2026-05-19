'use client';

import { useState } from 'react';

export function AISummary() {
  const [summary, setSummary] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const generateSummary = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/summary/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Failed to generate summary');

      const data = await response.json();
      setSummary(data.summary);
    } catch (error) {
      setSummary('Unable to generate summary. ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="card">
      <h2 className="card-title">🤖 AI Summary</h2>
      <div className="space-y-4">
        {summary ? (
          <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
            <p className="text-slate-200">{summary}</p>
          </div>
        ) : (
          <div className="p-4 bg-slate-800 rounded-lg border border-slate-700 text-slate-400 italic">
            Click "Generate" to create an AI-powered summary of your daily activity (v2 feature)
          </div>
        )}
        <button
          onClick={generateSummary}
          disabled={isGenerating}
          className="button disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? 'Generating...' : 'Generate Summary'}
        </button>
      </div>
    </div>
  );
}
