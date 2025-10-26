
import React from 'react';
import type { MatchResult } from '../types';

interface CandidateCardProps {
  match: MatchResult;
  onAsk: () => void;
}

const ProgressBar: React.FC<{ score: number }> = ({ score }) => {
  const getColor = (s: number) => {
    if (s < 50) return 'bg-red-500';
    if (s < 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="relative pt-1">
      <div className="flex mb-2 items-center justify-between">
        <div>
          <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-sky-600 bg-sky-200">
            Match Score
          </span>
        </div>
        <div className="text-right">
          <span className={`text-xs font-semibold inline-block ${getColor(score).replace('bg','text')}`}>
            {score}%
          </span>
        </div>
      </div>
      <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-sky-200">
        <div style={{ width: `${score}%` }} className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${getColor(score)} transition-all duration-500`}></div>
      </div>
    </div>
  );
};

const CandidateCard: React.FC<CandidateCardProps> = ({ match, onAsk }) => {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 transition-all hover:shadow-xl hover:scale-[1.01] flex flex-col">
      <div className="flex-grow">
        <div className="flex justify-between items-start">
            <div>
                <h3 className="text-xl font-bold text-slate-800 dark:text-white">{match.resume.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{match.resume.email}</p>
            </div>
            <span className="text-xs text-slate-400 dark:text-slate-500">{match.resume.fileName}</span>
        </div>
        
        <div className="my-4">
            <ProgressBar score={match.score} />
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">{match.explanation.summary}</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <h4 className="font-semibold text-green-600 dark:text-green-400 mb-2">Strengths</h4>
            <ul className="list-disc list-inside space-y-1 text-slate-600 dark:text-slate-300">
              {match.explanation.strengths.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-red-600 dark:text-red-400 mb-2">Weaknesses</h4>
            <ul className="list-disc list-inside space-y-1 text-slate-600 dark:text-slate-300">
              {match.explanation.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
            </ul>
          </div>
        </div>
      </div>
      
      <div className="mt-6">
        <button 
          onClick={onAsk}
          className="w-full bg-sky-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-sky-700 transition-colors focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-opacity-50"
        >
          Ask about this Resume
        </button>
      </div>
    </div>
  );
};

export default CandidateCard;
