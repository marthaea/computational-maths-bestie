import React, { useState } from 'react';
import { Statistics, StatisticsSummary } from '../utils/calculations';

interface StatisticsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const fmt = (n: number | null) => (n === null ? 'needs 2+ numbers' : (Math.round(n * 10000) / 10000).toString());

const StatisticsPanel: React.FC<StatisticsPanelProps> = ({ isOpen, onClose }) => {
  const [values, setValues] = useState<string>('');
  const [results, setResults] = useState<StatisticsSummary | null>(null);
  const [error, setError] = useState<string>('');
  const [showWorking, setShowWorking] = useState(false);

  const handleCalculate = () => {
    try {
      setResults(Statistics.describe(Statistics.parse(values)));
      setError('');
    } catch (e) {
      setResults(null);
      setError((e as Error).message);
    }
  };

  if (!isOpen) return null;

  const rows: Array<[string, number | null]> = results
    ? [
        ['Count', results.count],
        ['Sum', results.sum],
        ['Mean', results.mean],
        ['Median', results.median],
        ['Std. deviation (population)', results.standardDeviation],
        ['Std. deviation (sample)', results.sampleStandardDeviation],
        ['Variance (population)', results.variance],
        ['Variance (sample)', results.sampleVariance],
        ['Minimum', results.min],
        ['Maximum', results.max],
        ['Range', results.range],
      ]
    : [];

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="stats-title">
      <div className="bg-gray-900/95 backdrop-blur-sm rounded-xl p-6 w-96 max-w-full max-h-[90vh] overflow-y-auto border border-gray-700/50 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 id="stats-title" className="text-xl font-bold text-white">Statistics Calculator</h2>
          <button
            onClick={onClose}
            aria-label="Close statistics"
            className="text-gray-400 hover:text-white text-2xl transition-colors"
          >
            ×
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="stats-values" className="block text-sm font-medium text-gray-300 mb-1">
              Enter values (commas, spaces or one per line)
            </label>
            <textarea
              id="stats-values"
              value={values}
              onChange={(e) => setValues(e.target.value)}
              className="w-full bg-gray-800/90 text-white rounded-lg px-3 py-2 h-24 resize-none border border-gray-600/50 focus:border-orange-500/50 focus:outline-none transition-colors"
              placeholder="1, 2, 3, 4, 5"
            />
          </div>

          <button
            onClick={handleCalculate}
            className="w-full bg-blue-600/90 hover:bg-blue-500/90 text-white py-2 rounded-lg transition-colors font-medium shadow-lg"
          >
            Calculate Statistics
          </button>

          {error && (
            <p role="alert" className="text-sm text-red-300 bg-red-900/40 border border-red-700/50 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          {results && (
            <div className="bg-gray-800/90 rounded-lg p-4 space-y-2 border border-gray-600/50">
              <h3 className="text-white font-semibold mb-2">Results:</h3>
              {rows.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3 text-sm">
                  <span className="text-gray-300 font-medium">{label}:</span>
                  <span className="text-white font-mono text-right">{fmt(value)}</span>
                </div>
              ))}
              <p className="text-xs text-gray-400 pt-1">
                Use population when your numbers are the whole group, and sample when they are part of a bigger group.
              </p>

              <button
                onClick={() => setShowWorking((v) => !v)}
                aria-expanded={showWorking}
                className="w-full mt-2 bg-gray-700/80 hover:bg-gray-600/80 text-orange-300 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                {showWorking ? 'Hide working' : 'Show working'}
              </button>
              {showWorking && (
                <ol className="mt-2 space-y-2 text-sm text-gray-200 list-decimal pl-5">
                  {results.steps.map((step) => (
                    <li key={step} className="font-mono break-words">{step}</li>
                  ))}
                </ol>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatisticsPanel;
