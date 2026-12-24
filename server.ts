import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createApiRouter, mountPickyPantryStatic } from './server/app.js';

async function start() {
  const app = express();
  app.set('trust proxy', 1);

  const PORT = Number(process.env.PORT) || 3000;

  app.use('/api', createApiRouter());
  mountPickyPantryStatic(app);

  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PickyPantry dev server running on port ${PORT}`);
  });
}

start();
