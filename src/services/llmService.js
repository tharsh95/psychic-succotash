import { GoogleGenerativeAI } from '@google/generative-ai';

const generateAnalysis = async (prompt, issues, apiKey) => {
    if (!apiKey) {
        throw new Error('Google Gemini API key is missing.');
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    // User updated model to gemini-2.5-flash in Step 85, preserving that
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Prepare context from issues
    // Taking the last 20 issues to avoid context window limits and keep it efficient as requested in bonus tips
    const issuesContext = issues.slice(0, 20).map(issue =>
        `- [${issue.title}](${issue.html_url}): ${issue.body ? issue.body.substring(0, 200) + '...' : 'No description'}`
    ).join('\n');

    const fullPrompt = `
You are an expert code analyst.
Analyze the following GitHub issues for the repository.

User Prompt: ${prompt}

Issues Context:
${issuesContext}

Provide a concise and helpful analysis.
    `;

    try {
        const result = await model.generateContent(fullPrompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to generate analysis from LLM.");
    }
};

export { generateAnalysis };
