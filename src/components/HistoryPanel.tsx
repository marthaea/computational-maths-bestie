import React from 'react';
import { answerOf } from '../utils/history';

interface HistoryPanelProps {
  isOpen: boolean;
  history: string[];
  onUse: (value: string) => void;
  onClear: () => void;
  onClose: () => void;
}


const HistoryPanel: React.FC<HistoryPanelProps> = ({ isOpen, history, onUse, onClear, onClose }) => {
  if (!isOpen) return null;
  const newestFirst = [...history].reverse();

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true" aria-labelledby="history-title">
      <div className="bg-gray-900/95 backdrop-blur-sm rounded-xl p-6 w-96 max-w-full max-h-[90vh] overflow-y-auto border border-gray-700/50 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 id="history-title" className="text-xl font-bold text-white">History</h2>
          <button onClick={onClose} aria-label="Close history" className="text-gray-400 hover:text-white text-2xl transition-colors">
            ×
          </button>
        </div>

        {newestFirst.length === 0 ? (
          <p className="text-gray-300 text-sm">Your calculations will show here. They stay on this device.</p>
        ) : (
          <>
            <ul className="space-y-2">
              {newestFirst.map((entry, index) => (
                <li key={`${index}-${entry}`} className="flex items-center justify-between gap-3 bg-gray-800/90 rounded-lg px-3 py-2 border border-gray-600/50">
                  <span className="text-gray-100 font-mono text-sm break-all">{entry}</span>
                  <button
                    onClick={() => onUse(answerOf(entry))}
                    className="shrink-0 text-xs font-medium text-orange-300 hover:text-orange-200 bg-gray-700/80 rounded-md px-2 py-1"
                    aria-label={`Use ${answerOf(entry)}`}
                  >
                    Use
                  </button>
                </li>
              ))}
            </ul>
            <button
              onClick={onClear}
              className="w-full mt-4 bg-gray-700/80 hover:bg-gray-600/80 text-gray-200 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Clear history
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default HistoryPanel;
