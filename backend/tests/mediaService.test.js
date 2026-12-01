import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { env } from '../config/env.js';
import { deleteStoredMedia, initializeMediaStorage, LOCAL_UPLOADS_ROOT, uploadImageBuffer } from '../services/mediaService.js';

const createdMedia = [];

afterEach(async () => {
  for (const publicId of createdMedia.splice(0)) {
    await deleteStoredMedia(publicId);
  }
});

describe('media storage', () => {
  it('uses the configured absolute root for private room and design media', async () => {
    expect(path.resolve(LOCAL_UPLOADS_ROOT)).toBe(
      path.resolve(env.mediaStoragePath || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads'))
    );
  });

  it.skipIf(env.cloudinary.isConfigured)('persists local media at its returned reference', async () => {
    const result = await uploadImageBuffer(Buffer.from('test media'), {
      folder: 'test',
      format: 'png',
    });
    createdMedia.push(result.publicId);

    expect(result.provider).toBe('local');
    await expect(
      fs.access(path.join(LOCAL_UPLOADS_ROOT, 'test', path.basename(result.publicId)))
    ).resolves.toBeUndefined();
  });

  it('rejects local media paths outside the configured storage root', async () => {
    await expect(deleteStoredMedia('local:../outside.txt')).rejects.toThrow(
      'outside the configured media directory'
    );
  });

  it('creates a missing storage directory and passes the write probe', async () => {
    const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'wallpalette-storage-'));
    const storageRoot = path.join(tempRoot, 'missing', 'uploads');
    try {
      await expect(initializeMediaStorage(storageRoot)).resolves.toBe(path.resolve(storageRoot));
      await expect(fs.access(path.join(storageRoot, 'rooms'))).resolves.toBeUndefined();
    } finally {
      await fs.rm(tempRoot, { recursive: true, force: true });
    }
  });

  it('rejects an invalid storage target', async () => {
    const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'wallpalette-storage-'));
    const fileTarget = path.join(tempRoot, 'not-a-directory');
    await fs.writeFile(fileTarget, 'occupied');
    try {
      await expect(initializeMediaStorage(fileTarget)).rejects.toBeTruthy();
    } finally {
      await fs.rm(tempRoot, { recursive: true, force: true });
    }
  });
});
