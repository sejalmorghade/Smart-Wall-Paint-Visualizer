import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { LOCAL_UPLOADS_ROOT } from './services/mediaService.js';
import { ensureCsrfCookie, verifyCsrf } from './middleware/csrfMiddleware.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import colorRoutes from './routes/colorRoutes.js';
import patternRoutes from './routes/patternRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import { sendSuccess } from './utils/apiResponse.js';
import { getConfigMap } from './services/configService.js';
import { authenticate } from './middleware/authMiddleware.js';

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: env.frontendUrl,
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());
  app.use(ensureCsrfCookie);

  // Serve local development fallback uploads with CORS headers for HTML5 Canvas export
  app.use(
    '/uploads',
    (_req, res, next) => {
      res.setHeader('Access-Control-Allow-Origin', env.frontendUrl);
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      next();
    },
    express.static(LOCAL_UPLOADS_ROOT)
  );

  app.get('/api/health', (_req, res) => {
    return sendSuccess(res, 200, 'WallPalette API is running', {
      status: 'ok',
      mediaProvider: env.cloudinary.isConfigured ? 'cloudinary' : 'local-fallback',
    });
  });

  app.get('/api/projects/limits', authenticate, async (_req, res, next) => {
    try {
      const limits = await getConfigMap();
      return sendSuccess(res, 200, 'Upload and selection limits retrieved', { limits });
    } catch (err) {
      return next(err);
    }
  });

  // Enforce CSRF check for state-changing /api requests
  app.use('/api', verifyCsrf);

  app.use('/api/auth', authRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/colors', colorRoutes);
  app.use('/api/patterns', patternRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/feedback', feedbackRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
