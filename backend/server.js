import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { ensureDefaultConfigs } from './services/configService.js';
import { createApp } from './app.js';

async function startServer() {
  try {
    await connectDB();
    await ensureDefaultConfigs();

    const app = createApp();
    app.listen(env.port, () => {
      console.log(`WallPalette backend running on http://localhost:${env.port}`);
      console.log(
        `Media storage mode: ${
          env.cloudinary.isConfigured ? 'Cloudinary' : 'Local development fallback (backend/uploads)'
        }`
      );
    });
  } catch (err) {
    console.error('Failed to start WallPalette backend:', err.message);
    process.exit(1);
  }
}

startServer();
