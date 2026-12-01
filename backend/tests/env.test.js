import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const backendPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function importProductionConfig(overrides = {}) {
  const childEnv = {
    ...process.env,
    NODE_ENV: 'production',
    JWT_SECRET: 'test-secret',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/wallpalette_test',
    CLOUDINARY_CLOUD_NAME: '',
    CLOUDINARY_API_KEY: '',
    CLOUDINARY_API_SECRET: '',
    MEDIA_STORAGE_PATH: '',
    ...overrides,
  };
  return spawnSync(
    process.execPath,
    ['--input-type=module', '-e', "import('./config/env.js')"],
    { cwd: backendPath, env: childEnv, encoding: 'utf8' }
  );
}

describe('production environment validation', () => {
  it('requires an explicit absolute persistent local media path', () => {
    const result = importProductionConfig();
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('MEDIA_STORAGE_PATH must be an absolute persistent directory');
  });

  it('rejects relative local media paths', () => {
    const result = importProductionConfig({ MEDIA_STORAGE_PATH: 'relative/uploads' });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('MEDIA_STORAGE_PATH must be an absolute path');
  });

  it('accepts an absolute local media path without Cloudinary', () => {
    const result = importProductionConfig({
      MEDIA_STORAGE_PATH: path.join(backendPath, 'test-media'),
    });
    expect(result.status).toBe(0);
  });

  it('requires an explicit production MongoDB URI', () => {
    const result = importProductionConfig({ MONGODB_URI: '' });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('MONGODB_URI environment variable must be set in production');
  });
});
