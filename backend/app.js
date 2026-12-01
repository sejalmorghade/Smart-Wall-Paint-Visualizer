import express from 'express';
import path from 'node:path';
import mongoose from 'mongoose';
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
import { sendError, sendSuccess } from './utils/apiResponse.js';
import { getConfigMap } from './services/configService.js';
import { authenticate } from './middleware/authMiddleware.js';
import { Project } from './models/Project.js';

function authorizePrivateMedia(folder) {
  return async (req, res, next) => {
    try {
      const filename = req.path.slice(1);
      if (!/^[a-f0-9-]{36}\.(jpg|png)$/i.test(filename)) {
        return sendError(res, 404, 'Media not found');
      }

      const publicId = `local:${folder}/${filename}`;
      const mediaFilter =
        folder === 'rooms'
          ? { originalImagePublicId: publicId }
          : folder === 'designs'
            ? { 'savedDesigns.finalImagePublicId': publicId }
            : null;
      if (!mediaFilter) {
        return sendError(res, 404, 'Media not found');
      }

      const project = await Project.findOne(mediaFilter)
        .select('userId')
        .lean();

      if (!project) {
        return sendError(res, 404, 'Media not found');
      }
      if (
        req.user.role !== 'admin' &&
        String(project.userId) !== String(req.user._id)
      ) {
        return sendError(res, 403, 'You do not have permission to access this media');
      }
      res.setHeader('Cache-Control', 'private, no-store');
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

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

  app.use('/uploads', (_req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', env.frontendUrl);
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
  });
  app.use(
    '/uploads/rooms',
    authenticate,
    authorizePrivateMedia('rooms'),
    express.static(path.join(LOCAL_UPLOADS_ROOT, 'rooms'))
  );
  app.use(
    '/uploads/designs',
    authenticate,
    authorizePrivateMedia('designs'),
    express.static(path.join(LOCAL_UPLOADS_ROOT, 'designs'))
  );
  app.use(
    '/uploads/patterns',
    express.static(path.join(LOCAL_UPLOADS_ROOT, 'patterns'))
  );

  app.get('/api/health', (_req, res) => {
    return sendSuccess(res, 200, 'WallPalette API is running', {
      status: 'ok',
      mediaProvider: 'local',
      publicPatternProvider: env.cloudinary.isConfigured ? 'cloudinary' : 'local',
    });
  });

  app.get('/api/health/ready', async (_req, res) => {
    if (mongoose.connection.readyState !== 1) {
      return sendError(res, 503, 'Database is not ready');
    }
    try {
      await mongoose.connection.db.admin().ping();
      return sendSuccess(res, 200, 'WallPalette API and database are ready', {
        status: 'ready',
        database: 'connected',
      });
    } catch {
      return sendError(res, 503, 'Database is not ready');
    }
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
