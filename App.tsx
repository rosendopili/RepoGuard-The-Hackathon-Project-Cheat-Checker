import React, { useState, useCallback, useEffect } from 'react';
import FileUpload from './components/FileUpload';
import RepoCard from './components/RepoCard';
import RepoDetailsModal from './components/RepoDetailsModal';
import { RepoAnalysis, Settings, SortOption } from './types';
import { fetchRepoReadme } from './services/github';
import { analyzeRepoContent } from './services/geminiService';
import { Shield, BarChart3, Settings as SettingsIcon, Github, RefreshCw, Trash2, StopCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const App: React.FC = () => {
  const [repos, setRepos] = useState<RepoAnalysis[]>([]);
  const [selectedRepo, setSelectedRepo] = useState<RepoAnalysis | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [settings, setSettings] = useState<Settings>({ githubToken: '' });
  const [showSettings, setShowSettings] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>(SortOption.SCORE_DESC);
  const [stopRequest, setStopRequest] = useState(false);

  // Queue processing logic
  const processQueue = useCallback(async (queue: RepoAnalysis[]) => {
    setIsProcessing(true);
    setStopRequest(false);
    setProgress({ current: 0, total: queue.length });

    // Process one by one to manage rate limits effectively and sequence updates
    for (let i = 0; i < queue.length; i++) {
      if (stopRequest) break; // Check simplistic stop flag (in a real app, use AbortController)
      
      const repo = queue[i];
      // Skip if already completed to allow re-runs of failed only
      if (repo.status === 'completed') {
         setProgress(prev => ({ ...prev, current: prev.current + 1 }));
         continue;
      }

      // Update status to analyzing
      setRepos(prev => prev.map(r => r.id === repo.id ? { ...r, status: 'analyzing' } : r));

      try {
        // 1. Fetch Data
        let readme = "";
        let desc = "";
        
        try {
            const data = await fetchRepoReadme(repo.owner, repo.name, settings.githubToken);
            readme = data.text;
            desc = data.description;
        } catch (err) {
            console.error("GitHub fetch failed, proceeding with minimal info", err);
            readme = "Could not fetch README due to API rate limits or privacy.";
            desc = "No description available.";
        }

        // 2. Analyze with Gemini
        const result = await analyzeRepoContent(repo.name, desc, readme);

        // 3. Update State
        setRepos(prev => prev.map(r => r.id === repo.id ? {
          ...r,
          status: 'completed',
          description: desc,
          readmeContent: readme,
          score: result.score,
          reasoning: result.reasoning,
          verificationSteps: result.verificationSteps
        } : r));

      } catch (error) {
        setRepos(prev => prev.map(r => r.id === repo.id ? { ...r, status: 'error', error: 'Analysis failed' } : r));
      }

      setProgress(prev => ({ ...prev, current: prev.current + 1 }));
      
      // Small delay to be nice to APIs
      await new Promise(r => setTimeout(r, 1000));
    }

    setIsProcessing(false);
  }, [settings.githubToken, stopRequest]);

  const handleDataLoaded = (newRepos: RepoAnalysis[]) => {
    setRepos(newRepos);
  };

  const startAnalysis = () => {
    processQueue(repos);
  };

  const stopAnalysis = () => {
      setStopRequest(true);
      setIsProcessing(false);
  };

  const clearData = () => {
    setRepos([]);
    setIsProcessing(false);
  };

  // Sorting Logic
  const sortedRepos = [...repos].sort((a, b) => {
    if (sortBy === SortOption.SCORE_DESC) return (b.score || 0) - (a.score || 0);
    if (sortBy === SortOption.SCORE_ASC) return (a.score || 0) - (b.score || 0);
    return a.name.localeCompare(b.name);
  });

  // Chart Data
  const chartData = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(score => ({
    name: score.toString(),
    count: repos.filter(r => r.score === score).length
  }));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30">
      
      {/* Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-lg shadow-lg shadow-indigo-500/20">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              RepoGuard
            </span>
          </div>
          
          <div className="flex items-center gap-4">
             <button 
               onClick={() => setShowSettings(!showSettings)}
               className={`p-2 rounded-lg transition-colors ${showSettings ? 'bg-indigo-500/20 text-indigo-400' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
             >
               <SettingsIcon className="w-5 h-5" />
             </button>
          </div>
        </div>
        
        {/* Settings Panel */}
        {showSettings && (
           <div className="bg-slate-900 border-b border-slate-800 p-4 animate-in slide-in-from-top-2">
             <div className="max-w-7xl mx-auto flex flex-col sm:flex-row gap-4 items-end sm:items-center">
                <div className="flex-1 w-full">
                  <label className="block text-xs font-medium text-slate-400 mb-1">GitHub Personal Access Token (Optional)</label>
                  <input 
                    type="password" 
                    value={settings.githubToken}
                    onChange={(e) => setSettings({...settings, githubToken: e.target.value})}
                    placeholder="ghp_..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Required to avoid rate limits (60 requests/hr) when analyzing many repos.</p>
                </div>
             </div>
           </div>
        )}
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        
        {repos.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in zoom-in duration-500">
            <div className="text-center mb-8">
              <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Detect Code Plagiarism <span className="text-indigo-400">Instantly</span></h1>
              <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                Batch analyze GitHub repositories using AI to identify tutorial clones, boilerplate dumps, and academic dishonesty.
              </p>
            </div>
            <FileUpload onDataLoaded={handleDataLoaded} />
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Dashboard Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
               {/* Controls */}
               <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
                  <div>
                    <h2 className="text-lg font-semibold mb-1">Analysis Control</h2>
                    <p className="text-sm text-slate-400 mb-6">
                      {progress.current} / {progress.total} repositories processed
                    </p>
                  </div>
                  
                  <div className="flex gap-3">
                    {!isProcessing ? (
                        <button 
                        onClick={startAnalysis}
                        disabled={repos.every(r => r.status === 'completed')}
                        className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2.5 rounded-lg font-medium transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
                        >
                        <RefreshCw className="w-4 h-4" />
                        {progress.current > 0 ? 'Resume' : 'Start Scan'}
                        </button>
                    ) : (
                         <button 
                        onClick={stopAnalysis}
                        className="flex-1 bg-red-600/20 border border-red-600/50 hover:bg-red-600/30 text-red-400 px-4 py-2.5 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                        >
                        <StopCircle className="w-4 h-4" />
                        Stop
                        </button>
                    )}
                    
                    <button 
                      onClick={clearData}
                      disabled={isProcessing}
                      className="px-4 py-2.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-400 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
               </div>

               {/* Score Distribution Chart */}
               <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 h-[240px]">
                  <h3 className="text-sm font-semibold text-slate-400 mb-4 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" /> Score Distribution
                  </h3>
                  <ResponsiveContainer width="100%" height="80%">
                    <BarChart data={chartData}>
                      <XAxis dataKey="name" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                        cursor={{ fill: '#1e293b' }}
                      />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={index >= 7 ? '#ef4444' : index >= 4 ? '#eab308' : '#10b981'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
               </div>
            </div>

            {/* Results Grid */}
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Repositories ({repos.length})</h3>
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-slate-900 border border-slate-700 text-sm rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-indigo-500/50"
              >
                <option value={SortOption.SCORE_DESC}>Highest Risk First</option>
                <option value={SortOption.SCORE_ASC}>Lowest Risk First</option>
                <option value={SortOption.NAME_ASC}>Name (A-Z)</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-20">
              {sortedRepos.map((repo) => (
                <RepoCard 
                  key={repo.id} 
                  repo={repo} 
                  onClick={() => setSelectedRepo(repo)} 
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Modal */}
      {selectedRepo && (
        <RepoDetailsModal 
          repo={selectedRepo} 
          onClose={() => setSelectedRepo(null)} 
        />
      )}
    </div>
  );
};

export default App;
