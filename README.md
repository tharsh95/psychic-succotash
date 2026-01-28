# GitHub Issue Analyzer Backend

A Node.js backend service to scan GitHub issues and analyze them using Google Gemini.

## Features

- **Scan**: Fetches open issues from a GitHub repository and caches them in a local SQLite database.
- **Analyze**: Uses Google Gemini to analyze cached issues based on a natural language prompt.
- **SQLite Storage**: Efficient and simple local caching.

## Prerequisites

- Node.js installed
- GitHub Personal Access Token (optional, for higher rate limits)
- Google Gemini API Key

## Setup

1.  **Install dependencies**:
    ```bash
    npm install
    ```

2.  **Configure Environment**:
    Copy `.env.example` to `.env` and fill in your keys:
    ```bash
    cp .env.example .env
    ```
    - `GITHUB_TOKEN`: Your GitHub PAT.
    - `GEMINI_API_KEY`: Your Google Gemini API Key.

3.  **Run the Server**:
    - Production/Standard:
      ```bash
      npm start
      ```
    - Development (with hot-reload):
      ```bash
      npm run dev
      ```

## API Usage

### 1. Scan a Repository

**Endpoint**: `POST /scan`

**Body**:
```json
{
  "repo": "owner/repo-name"
}
```

**Response**:
```json
{
  "repo": "owner/repo-name",
  "issues_fetched": 42,
  "cached_successfully": true
}
```

### 2. Analyze Issues

**Endpoint**: `POST /analyze`

**Body**:
```json
{
  "repo": "owner/repo-name",
  "prompt": "Summarize the top 3 critical bugs."
}
```

**Response**:
```json
{
  "analysis": "Here are the top 3 critical bugs based on the issues..."
}
```

## Storage Decision

We chose **SQLite** (`sqlite3`) over In-Memory or JSON file storage for the following reasons:

1.  **Persistence**: Unlike **In-Memory** storage, SQLite retains data after server restarts, ensuring issues don't need to be re-fetched every time.
2.  **Concurrency & Scalability**: Unlike **JSON file storage**, which requires reading/writing the entire file for every update and risks corruption with concurrent writes, SQLite handles concurrent access safely and efficiently.
3.  **Querying**: SQLite allows for efficient SQL querying (e.g., matching by ID, filtering), which is more robust than parsing large JSON arrays manually.
4.  **Simplicity**: It provides a robust, zero-configuration database engine without the overhead of a separate server process (like PostgreSQL/MySQL).

## Prompts Used

### Creation Prompt
The application was generated using the following initial prompt:
> "Build a Node.js backend service using Express with the following requirements: 
> POST /scan: Fetch all open GitHub issues... Cache using JSON/SQLite. 
> POST /analyze: Load cached issues... Combine with prompt... Call LLM. 
> Use async/await, clean separation of routes and services. Bonus: GitHub token, limit issue count, log scan time."

### Design & Architecture
- "Use SQLite for local storage to cache issues."
- "Use Google Gemini for the LLM integration."

### Implementation
- "Create a `storageService` using `sqlite3` to store extracted issue fields: `id`, `title`, `body`, `html_url`, `created_at`."
- "Implement a POST `/scan` endpoint that fetches issues from GitHub and saves them to the database."
- "Implement a POST `/analyze` endpoint that retrieves cached issues and sends them to Gemini with a user prompt."

### LLM Request Construction (Internal)
The prompt sent to the LLM inside `llmService.js` is constructed as follows:
```text
You are an expert code analyst.
Analyze the following GitHub issues for the repository.

User Prompt: ${prompt}

### Uded only 20 issues to avoid context window limits
Issues Context:
${issuesContext}

Provide a concise and helpful analysis. 