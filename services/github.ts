interface GithubRepoData {
  owner: string;
  repo: string;
}

export const parseGithubUrl = (url: string): GithubRepoData | null => {
  try {
    const urlObj = new URL(url);
    if (urlObj.hostname !== 'github.com') return null;
    const parts = urlObj.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;
    return { owner: parts[0], repo: parts[1].replace('.git', '') };
  } catch (e) {
    return null;
  }
};

export const fetchRepoReadme = async (owner: string, repo: string, token?: string): Promise<{ text: string; description: string }> => {
  const headers: HeadersInit = {
    'Accept': 'application/vnd.github.v3+json',
  };
  
  if (token) {
    headers['Authorization'] = `token ${token}`;
  }

  try {
    // 1. Fetch Repo Metadata for description
    const metaRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers });
    if (!metaRes.ok) throw new Error(`GitHub API Error: ${metaRes.status}`);
    const metaData = await metaRes.json();
    const description = metaData.description || "No description provided.";

    // 2. Fetch Readme
    const readmeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/readme`, { headers });
    
    let text = "";
    if (readmeRes.ok) {
        const readmeData = await readmeRes.json();
        // GitHub returns content in base64
        text = atob(readmeData.content.replace(/\n/g, ''));
    } else {
        text = "No README.md found.";
    }

    return { text, description };

  } catch (error) {
    console.error("Failed to fetch repo data", error);
    throw error;
  }
};
