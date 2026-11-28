import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable must be set in production.');
}

if (!isProduction && !process.env.JWT_SECRET) {
  console.warn('[env] JWT_SECRET not set; using development fallback secret. Set JWT_SECRET in .env before deployment.');
}

const cloudinaryCloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() || '';
const cloudinaryApiKey = process.env.CLOUDINARY_API_KEY?.trim() || '';
const cloudinaryApiSecret = process.env.CLOUDINARY_API_SECRET?.trim() || '';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  port: Number(process.env.PORT) || 5000,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/wallpalette',
  jwtSecret: process.env.JWT_SECRET || 'wallpalette-dev-only-jwt-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  cloudinary: {
    cloudName: cloudinaryCloudName,
    apiKey: cloudinaryApiKey,
    apiSecret: cloudinaryApiSecret,
    isConfigured: Boolean(cloudinaryCloudName && cloudinaryApiKey && cloudinaryApiSecret),
  },
};
