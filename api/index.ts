import express from 'express';
import cors from 'cors';
import campaignRoutes from '../server/src/routes/campaigns';

// Enable BigInt JSON serialization
(BigInt.prototype as any).toJSON = function () {
  return this.toString();
};

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api', campaignRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

export default app;
