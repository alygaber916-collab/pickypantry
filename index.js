import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createApiRouter, mountPickyPantryStatic } from './server/app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);

const PORT = Number(process.env.PORT) || 3000;
const distDir = path.join(__dirname, 'dist');

app.use('/api', createApiRouter());
mountPickyPantryStatic(app);
app.use(express.static(distDir));

app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`PickyPantry running on port ${PORT}`);
});
