import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;

/**
 * Connects Mongoose. If MONGO_URI is empty (local development only) we boot an
 * embedded MongoDB that stores its files in server/.data, so a reviewer can run
 * the project without installing MongoDB. Production always needs MONGO_URI.
 */
export async function connectDB() {
  let uri = env.MONGO_URI;

  if (!uri) {
    if (env.isProd && !env.DEMO_EMBEDDED_DB) throw new Error('MONGO_URI is required in production (or set DEMO_EMBEDDED_DB=true for a throwaway demo)');
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    // Local dev keeps data in server/.data between restarts; a hosted demo uses a throwaway folder.
    const dbPath = env.isProd ? fs.mkdtempSync(path.join(os.tmpdir(), 'eventora-db-')) : path.resolve('.data');
    fs.mkdirSync(dbPath, { recursive: true });
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbPath,
        storageEngine: 'wiredTiger',
        port: env.isProd ? undefined : 27027,
        // Keep MongoDB's cache small so it fits next to Node on a 512 MB instance.
        args: ['--wiredTigerCacheSizeGB', '0.25'],
      },
    });
    uri = memoryServer.getUri('eventora');
    console.log(`[db] No MONGO_URI set, using embedded MongoDB at ${uri}`);
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log('[db] Connected to MongoDB');
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}
