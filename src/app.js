import express from 'express';
import caseRoutes from './routes/caseRoutes.js';
import evidenceRoutes from './routes/evidenceRoutes.js';
import investigatorRoutes from './routes/investigatorRoutes.js';
import custodyRoutes from './routes/custodyRoutes.js';
import integrityRoutes from './routes/integrityRoutes.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Digital Forensics Evidence Management API aktif.',
    endpoints: {
      health: 'GET /api/health',
      cases: '/api/cases',
      evidence: '/api/evidence',
      investigators: '/api/investigators',
      custody: '/api/custody',
      integrity: '/api/integrity'
    }
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API berjalan.'
  });
});

app.use('/api/cases', caseRoutes);
app.use('/api/evidence', evidenceRoutes);
app.use('/api/investigators', investigatorRoutes);
app.use('/api/custody', custodyRoutes);
app.use('/api/integrity', integrityRoutes);

// Letakkan middleware 404 dan error handler setelah seluruh route.
app.use(notFound);
app.use(errorHandler);

export default app;
