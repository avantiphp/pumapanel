import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT) || 8080;
const distDir = path.resolve(__dirname);
const resolvedDist = fs.existsSync(path.join(distDir, 'index.html'))
  ? distDir
  : path.resolve(__dirname, 'dist');

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'puma-cloud', port });
});

app.use(express.static(resolvedDist, { index: false }));

app.get('*', (_req, res) => {
  res.sendFile(path.join(resolvedDist, 'index.html'));
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Puma Cloud listening on http://0.0.0.0:${port}`);
});
