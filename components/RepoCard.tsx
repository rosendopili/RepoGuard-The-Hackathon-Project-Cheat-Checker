import React from 'react';
import { RepoAnalysis } from '../types';
import { ShieldAlert, ShieldCheck, ExternalLink, Loader2, FileSearch } from 'lucide-react';

interface RepoCardProps {
  repo: RepoAnalysis;
  onClick: () => void;
}

const RepoCard: React.FC<RepoCardProps> = ({ repo, onClick }) => {
  const getScoreColor = (score?: number) => {
    if (score === undefined) return 'bg-slate-700 text-slate-300';
    if (score >= 8) return 'bg-red-500/20 text-red-400 border-red-500/30';
    if (score >= 5) return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
  };

  return (
    <div 
      onClick={onClick}
      className={`
        group relative p-4 rounded-xl border border-slate-800 bg-slate-900/50 
        hover:border-slate-600 hover:bg-slate-800 transition-all cursor-pointer
        ${repo.status === 'analyzing' ? 'animate-pulse' : ''}
      `}
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <h4 className="font-semibold text-slate-200 group-hover:text-white truncate max-w-[200px] md:max-w-xs">
            {repo.name}
          </h4>
          <p className="text-xs text-slate-500">{repo.owner}</p>
        </div>
        
        {repo.status === 'completed' && repo.score !== undefined && (
          <div className={`px-2.5 py-1 rounded-md text-xs font-bold border ${getScoreColor(repo.score)}`}>
            Score: {repo.score}/10
          </div>
        )}
        
        {repo.status === 'analyzing' && (
          <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
        )}

         {repo.status === 'error' && (
          <span className="text-xs text-red-400 bg-red-900/20 px-2 py-1 rounded">Error</span>
        )}
      </div>

      <div className="text-sm text-slate-400 line-clamp-2 min-h-[40px]">
        {repo.reasoning ? repo.reasoning : (
          <span className="italic opacity-50">
            {repo.status === 'pending' ? 'Waiting for analysis...' : 
             repo.status === 'analyzing' ? 'Analyzing content...' : 
             'No insights available.'}
          </span>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex gap-2">
           {repo.score && repo.score >= 7 && (
             <span className="flex items-center gap-1 text-xs text-red-400 font-medium">
               <ShieldAlert className="w-3 h-3" /> Suspicious
             </span>
           )}
           {repo.score && repo.score < 4 && (
             <span className="flex items-center gap-1 text-xs text-emerald-400 font-medium">
               <ShieldCheck className="w-3 h-3" /> Original
             </span>
           )}
        </div>
        
        <a 
          href={repo.url} 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="text-slate-500 hover:text-indigo-400 transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
};

export default RepoCard;
