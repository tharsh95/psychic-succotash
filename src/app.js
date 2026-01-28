import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import scanRoutes from './routes/scan.js';
import analyzeRoutes from './routes/analyze.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/scan', scanRoutes);
app.use('/analyze', analyzeRoutes);

// Root endpoint
app.get('/', (req, res) => {
    res.json({ status: 'Server is running', endpoints: ['POST /scan', 'POST /analyze'] });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

export default app;
