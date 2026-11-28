import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_UPLOADS_ROOT = path.resolve(__dirname, '..', 'uploads');

if (env.cloudinary.isConfigured) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

function extensionFromFormat(format) {
  if (format === 'png') return 'png';
  return 'jpg';
}

/**
 * Upload an image buffer to Cloudinary when configured, or to a clearly
 * separated local development fallback directory (`backend/uploads/`).
 */
export async function uploadImageBuffer(buffer, { folder = 'rooms', format = 'jpg' } = {}) {
  const safeFolder = String(folder).replace(/[^a-zA-Z0-9_-]/g, '');
  const ext = extensionFromFormat(format);

  if (env.cloudinary.isConfigured) {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `wallpalette/${safeFolder}`,
          resource_type: 'image',
          format: ext,
        },
        (err, result) => {
          if (err || !result) {
            return reject(err || new Error('Cloudinary upload failed'));
          }
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            provider: 'cloudinary',
          });
        }
      );
      uploadStream.end(buffer);
    });
  }

  // Local development fallback when Cloudinary credentials are unavailable
  const dirPath = path.join(LOCAL_UPLOADS_ROOT, safeFolder);
  await fs.mkdir(dirPath, { recursive: true });
  const fileName = `${crypto.randomUUID()}.${ext}`;
  const fullPath = path.join(dirPath, fileName);
  await fs.writeFile(fullPath, buffer);

  return {
    url: `/uploads/${safeFolder}/${fileName}`,
    publicId: `local:${safeFolder}/${fileName}`,
    provider: 'local',
  };
}

export async function deleteStoredMedia(publicId) {
  if (!publicId) return;

  if (publicId.startsWith('local:')) {
    const rel = publicId.slice('local:'.length);
    const resolved = path.resolve(LOCAL_UPLOADS_ROOT, rel);
    if (resolved.startsWith(LOCAL_UPLOADS_ROOT)) {
      await fs.unlink(resolved).catch(() => {});
    }
    return;
  }

  if (env.cloudinary.isConfigured) {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' }).catch(() => {});
  }
}

export { LOCAL_UPLOADS_ROOT };
