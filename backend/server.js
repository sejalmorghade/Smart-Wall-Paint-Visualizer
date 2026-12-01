import mongoose from 'mongoose';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { ensureDefaultConfigs } from './services/configService.js';
import { createApp } from './app.js';
import { initializeMediaStorage } from './services/mediaService.js';

let httpServer;
let shutdownStarted = false;

function shutdown(signal) {
  if (shutdownStarted) return;
  shutdownStarted = true;
  console.log(`Received ${signal}; closing WallPalette backend.`);

  if (!httpServer) {
    return mongoose.disconnect().catch((err) => {
      console.error('Failed to disconnect MongoDB during shutdown:', err.message);
      process.exitCode = 1;
    });
  }

  return httpServer.close((serverError) => {
    if (serverError) {
      console.error('Failed to close the HTTP server cleanly:', serverError.message);
      process.exitCode = 1;
    }
    mongoose.disconnect().catch((dbError) => {
      console.error('Failed to disconnect MongoDB during shutdown:', dbError.message);
      process.exitCode = 1;
    });
  });
}

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));

async function startServer() {
  try {
    await initializeMediaStorage();
    await connectDB();
    await ensureDefaultConfigs();

    const app = createApp();
    httpServer = app.listen(env.port, () => {
      console.log(`WallPalette backend running on http://localhost:${env.port}`);
      console.log(
        `Media storage mode: ${
          env.isProduction
            ? `Local persistent storage (${env.mediaStoragePath})`
            : env.cloudinary.isConfigured
              ? 'Cloudinary for public pattern media; local storage for room/design media'
              : 'Local development storage'
        }`
      );
    });
  } catch (err) {
    console.error('Failed to start WallPalette backend:', err.message);
    process.exit(1);
  }
}

startServer();
