import { CsvRow } from '../types';

export const parseCSV = (content: string): CsvRow[] => {
  const lines = content.split(/\r?\n/).filter(line => line.trim() !== '');
  if (lines.length === 0) return [];

  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  const data: CsvRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const currentLine = lines[i];
    // Simple regex to handle commas inside quotes
    const values = currentLine.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || currentLine.split(',');
    
    if (values.length > 0) {
      const row: CsvRow = {};
      headers.forEach((header, index) => {
        let val = values[index] ? values[index].trim() : '';
        val = val.replace(/^"|"$/g, '').replace(/""/g, '"');
        row[header] = val;
      });
      data.push(row);
    }
  }
  return data;
};

export const extractGithubUrl = (row: CsvRow): string | null => {
  // Look for any value that looks like a github url
  const githubRegex = /https?:\/\/github\.com\/[\w-]+\/[\w.-]+/;
  
  for (const key in row) {
    const match = row[key].match(githubRegex);
    if (match) return match[0];
  }
  return null;
};
