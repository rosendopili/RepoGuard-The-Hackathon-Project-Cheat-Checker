import React from 'react';
import { RepoAnalysis } from '../types';
import { X, ExternalLink, ShieldAlert, CheckCircle2, AlertTriangle, Terminal } from 'lucide-react';

interface RepoDetailsModalProps {
  repo: RepoAnalysis | null;
  onClose: () => void;
}

const RepoDetailsModal: React.FC<RepoDetailsModalProps> = ({ repo, onClose }) => {
  if (!repo) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-start bg-slate-900 sticky top-0 z-10">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-white">{repo.name}</h2>
              <a 
                href={repo.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-slate-400 hover:text-indigo-400 transition-colors"
              >
                <ExternalLink className="w-5 h-5" />
              </a>
            </div>
            <p className="text-slate-400 text-sm mt-1">{repo.owner}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar space-y-8">
          
          {/* Score Section */}
          <div className="flex flex-col md:flex-row gap-6 items-center bg-slate-800/50 p-6 rounded-xl border border-slate-700">
             <div className="relative flex items-center justify-center w-24 h-24">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-slate-800"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 - (251.2 * (repo.score || 0)) / 10}
                    className={`
                      ${(repo.score || 0) >= 7 ? 'text-red-500' : (repo.score || 0) >= 5 ? 'text-yellow-500' : 'text-emerald-500'}
                      transition-all duration-1000 ease-out
                    `}
                  />
                </svg>
                <span className="absolute text-3xl font-bold text-white">{repo.score}</span>
             </div>
             <div className="flex-1">
               <h3 className="text-lg font-semibold text-white mb-2">Plagiarism Risk Assessment</h3>
               <p className="text-slate-300 leading-relaxed">
                 {repo.reasoning || "No analysis details available."}
               </p>
             </div>
          </div>

          {/* Verification Steps */}
          {(repo.verificationSteps && repo.verificationSteps.length > 0) && (
            <div>
              <h3 className="flex items-center gap-2 text-lg font-semibold text-white mb-4">
                <Terminal className="w-5 h-5 text-indigo-400" />
                Manual Verification Steps
              </h3>
              <div className="bg-slate-950 rounded-xl p-1 border border-slate-800">
                <ul className="divide-y divide-slate-800/50">
                  {repo.verificationSteps.map((step, idx) => (
                    <li key={idx} className="p-4 flex gap-3 text-slate-300 hover:bg-slate-900/50 transition-colors">
                      <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-indigo-400 border border-slate-700">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Raw Data Preview (if fetched) */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Repository Description</h3>
            <div className="p-4 bg-slate-800/30 rounded-lg border border-slate-700/50 text-slate-400 italic">
               "{repo.description || "No description fetched."}"
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RepoDetailsModal;
