import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';
import { ensureAdmin, seedDemoData } from './services/seed.js';

async function start() {
  await connectDB();
  await ensureAdmin();
  if (env.SEED_ON_EMPTY) await seedDemoData({ onlyIfEmpty: true });

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`[api] Eventora API running on http://localhost:${env.PORT}`);
  });

  const shutdown = async () => {
    server.close();
    await disconnectDB();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
