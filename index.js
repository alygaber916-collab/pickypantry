import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const distDir = path.join(__dirname, 'dist');

app.use(express.static(distDir));
app.use('/PickyPantry/api', (_req, res) => {
  res.status(404).json({ error: 'Not available' });
});
app.use('/PickyPantry', express.static(path.join(__dirname, 'PickyPantry')));

app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`PickyPantry running on port ${PORT}`);
});
