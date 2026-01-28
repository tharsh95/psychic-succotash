import express from 'express';
import { getIssues } from '../services/storageService.js';
import { generateAnalysis } from '../services/llmService.js';

const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const { repo, prompt } = req.body;

        if (!repo || !prompt) {
            return res.status(400).json({ error: 'Both "repo" and "prompt" are required.' });
        }

        const issues = await getIssues(repo);

        if (!issues || issues.length === 0) {
            return res.status(404).json({ error: `No cached issues found for ${repo}. Please run /scan first.` });
        }

        const analysis = await generateAnalysis(prompt, issues, process.env.GEMINI_API_KEY);

        res.json({
            analysis
        });

    } catch (error) {
        console.error('Error in /analyze:', error);
        res.status(500).json({ error: error.message || 'Internal Server Error' });
    }
});

export default router;
