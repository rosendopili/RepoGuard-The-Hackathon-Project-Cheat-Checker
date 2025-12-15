import React, { useRef, useState } from 'react';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import { parseCSV, extractGithubUrl } from '../utils/csv';
import { RepoAnalysis } from '../types';
import { parseGithubUrl } from '../services/github';

interface FileUploadProps {
  onDataLoaded: (repos: RepoAnalysis[]) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    setError(null);
    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setError('Please upload a valid CSV file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      try {
        const rows = parseCSV(text);
        const repos: RepoAnalysis[] = [];
        
        rows.forEach((row, index) => {
          const url = extractGithubUrl(row);
          if (url) {
            const githubData = parseGithubUrl(url);
            if (githubData) {
              repos.push({
                id: `repo-${index}-${Date.now()}`,
                url: url,
                owner: githubData.owner,
                name: githubData.repo,
                status: 'pending'
              });
            }
          }
        });

        if (repos.length === 0) {
          setError('No valid GitHub URLs found in the CSV.');
        } else {
          onDataLoaded(repos);
        }
      } catch (err) {
        setError('Failed to parse CSV file.');
      }
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-10">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`
          relative border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-300
          ${isDragging 
            ? 'border-indigo-500 bg-indigo-500/10' 
            : 'border-slate-700 hover:border-indigo-400 hover:bg-slate-800/50'
          }
        `}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept=".csv" 
          onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])}
        />
        
        <div className="flex flex-col items-center gap-4">
          <div className="p-4 rounded-full bg-slate-800 ring-1 ring-slate-700">
            <Upload className="w-8 h-8 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-slate-200">Upload Repository CSV</h3>
            <p className="text-slate-400 mt-1">Drag & drop or click to browse</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700">
            <FileText className="w-3 h-3" />
            <span>Supported format: .csv</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3 text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
