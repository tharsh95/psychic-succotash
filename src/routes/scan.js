import express from 'express';
import { fetchIssues } from '../services/githubService.js';
import { saveIssues } from '../services/storageService.js';

const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const { repo } = req.body;

        if (!repo) {
            return res.status(400).json({ error: 'Repository name is required (e.g., owner/repo).' });
        }

        const issues = await fetchIssues(repo);

        if (!issues || issues.length === 0) {
            // Still save that we scanned it, or maybe just return
            return res.json({
                repo,
                issues_fetched: 0,
                cached_successfully: true, // effectively nothing to cache but scan worked
                message: "No open issues found."
            });
        }

        await saveIssues(repo, issues);

        res.json({
            repo,
            issues_fetched: issues.length,
            cached_successfully: true,
            issues
        });

    } catch (error) {
        console.error('Error in /scan:', error);
        res.status(500).json({ error: error.message || 'Internal Server Error' });
    }
});

export default router;
