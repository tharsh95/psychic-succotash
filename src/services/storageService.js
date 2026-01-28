import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure data directory exists
const dataDir = path.resolve(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'issues.db');
const db = new sqlite3.Database(dbPath);

// Initialize DB
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS issues (
            id INTEGER PRIMARY KEY,
            repo TEXT,
            github_id INTEGER,
            title TEXT,
            body TEXT,
            html_url TEXT,
            created_at TEXT,
            UNIQUE(repo, github_id)
        )
    `);
});

const saveIssues = (repo, issues) => {
    return new Promise((resolve, reject) => {
        const stmt = db.prepare(`
            INSERT OR REPLACE INTO issues (repo, github_id, title, body, html_url, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
        `);

        db.serialize(() => {
            db.run("BEGIN TRANSACTION");
            issues.forEach(issue => {
                stmt.run(repo, issue.id, issue.title, issue.body, issue.html_url, issue.created_at);
            });
            db.run("COMMIT", (err) => {
                if (err) reject(err);
                else resolve();
            });
            stmt.finalize();
        });
    });
};

const getIssues = (repo) => {
    return new Promise((resolve, reject) => {
        db.all("SELECT * FROM issues WHERE repo = ?", [repo], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
};

export { saveIssues, getIssues };
