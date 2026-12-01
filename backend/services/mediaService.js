import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_UPLOADS_ROOT =
  env.mediaStoragePath || path.resolve(__dirname, '..', 'uploads');

export async function initializeMediaStorage(storageRoot = LOCAL_UPLOADS_ROOT) {
  const resolvedRoot = path.resolve(storageRoot);
  await fs.mkdir(resolvedRoot, { recursive: true });
  await Promise.all([
    fs.mkdir(path.join(resolvedRoot, 'rooms'), { recursive: true }),
    fs.mkdir(path.join(resolvedRoot, 'designs'), { recursive: true }),
    fs.mkdir(path.join(resolvedRoot, 'patterns'), { recursive: true }),
  ]);

  const probePath = path.join(resolvedRoot, `.storage-write-probe-${crypto.randomUUID()}.tmp`);
  try {
    await fs.writeFile(probePath, 'write-check', { flag: 'wx' });
    await fs.unlink(probePath);
  } catch (err) {
    try {
      await fs.unlink(probePath);
    } catch {
      // The probe was never created or is already absent.
    }
    throw new Error(`MEDIA_STORAGE_PATH is not writable: ${resolvedRoot}`);
  }

  return resolvedRoot;
}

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

  const privateRoomDesignMedia = safeFolder === 'rooms' || safeFolder === 'designs';
  if (env.cloudinary.isConfigured && !privateRoomDesignMedia) {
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
  const temporaryPath = `${fullPath}.tmp`;
  try {
    await fs.writeFile(temporaryPath, buffer, { flag: 'wx' });
    await fs.rename(temporaryPath, fullPath);
  } catch (err) {
    try {
      await fs.unlink(temporaryPath);
    } catch (cleanupError) {
      if (cleanupError.code !== 'ENOENT') {
        console.error('Failed to remove incomplete local media file:', cleanupError.message);
      }
    }
    throw err;
  }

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
    const relativePath = path.relative(LOCAL_UPLOADS_ROOT, resolved);
    if (
      !relativePath ||
      relativePath === '..' ||
      relativePath.startsWith(`..${path.sep}`) ||
      path.isAbsolute(relativePath)
    ) {
      throw new Error('Stored media path is outside the configured media directory');
    }

    try {
      await fs.unlink(resolved);
    } catch (err) {
      if (err.code !== 'ENOENT') {
        console.error('Failed to remove local media file:', err.message);
      }
    }
    return;
  }

  if (env.cloudinary.isConfigured) {
    try {
      const result = await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
      if (!['ok', 'not found'].includes(result.result)) {
        console.error('Cloudinary did not confirm media deletion:', result.result);
      }
    } catch (err) {
      console.error('Failed to remove Cloudinary media:', err.message);
    }
  }
}

export { LOCAL_UPLOADS_ROOT };
