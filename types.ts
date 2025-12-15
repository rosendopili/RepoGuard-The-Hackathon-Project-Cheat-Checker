export interface RepoAnalysis {
  id: string;
  url: string;
  name: string;
  owner: string;
  description?: string;
  readmeContent?: string;
  
  // Analysis Results
  status: 'pending' | 'analyzing' | 'completed' | 'error';
  score?: number; // 1-10
  reasoning?: string;
  verificationSteps?: string[];
  error?: string;
}

export interface CsvRow {
  [key: string]: string;
}

export enum SortOption {
  SCORE_DESC = 'SCORE_DESC',
  SCORE_ASC = 'SCORE_ASC',
  NAME_ASC = 'NAME_ASC',
}

export interface Settings {
  githubToken: string;
}
