import axios from 'axios';

const fetchIssues = async (repo) => {
    try {
        // User modified URL in previous step, preserving it
        const url = `https://api.github.com/repos/${repo}/issues`;
        const headers = {
            'Accept': 'application/vnd.github.v3+json',
            'User-Agent': 'node-backend-service'
        };

        if (process.env.GITHUB_TOKEN) {
            headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
        }

        const response = await axios.get(url, { headers });

        // Extract required fields
        return response.data.map(issue => ({
            id: issue.id,
            title: issue.title,
            body: issue.body,
            html_url: issue.html_url,
            created_at: issue.created_at
        }));
    } catch (error) {
        console.error(`Error fetching issues from GitHub for ${repo}:`, error.message);
        throw new Error('Failed to fetch issues from GitHub');
    }
};

export { fetchIssues };
