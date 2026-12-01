import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  connectDB: vi.fn(),
  ensureDefaultConfigs: vi.fn(),
  findAdmin: vi.fn(),
  createAdmin: vi.fn(),
  countColors: vi.fn(),
  createColor: vi.fn(),
  countPatterns: vi.fn(),
  createPattern: vi.fn(),
  uploadImageBuffer: vi.fn(),
  hexToRgb: vi.fn(),
}));

vi.mock('../config/db.js', () => ({ connectDB: mocks.connectDB }));
vi.mock('../models/User.js', () => ({
  User: { findOne: mocks.findAdmin, create: mocks.createAdmin },
}));
vi.mock('../models/Color.js', () => ({
  Color: { countDocuments: mocks.countColors, create: mocks.createColor },
}));
vi.mock('../models/Pattern.js', () => ({
  Pattern: { countDocuments: mocks.countPatterns, create: mocks.createPattern },
}));
vi.mock('../services/configService.js', () => ({
  ensureDefaultConfigs: mocks.ensureDefaultConfigs,
}));
vi.mock('../services/mediaService.js', () => ({
  uploadImageBuffer: mocks.uploadImageBuffer,
}));
vi.mock('../validators/requestValidators.js', () => ({
  hexToRgb: mocks.hexToRgb,
}));

import { seed } from '../utils/seed.js';

describe('seed administrator credentials', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each([
    { name: 'both credentials are missing', credentials: {} },
    { name: 'the email is missing', credentials: { SEED_ADMIN_PASSWORD: 'provided-password' } },
    { name: 'the password is missing', credentials: { SEED_ADMIN_EMAIL: 'admin@example.com' } },
    {
      name: 'the email is blank',
      credentials: { SEED_ADMIN_EMAIL: '  ', SEED_ADMIN_PASSWORD: 'provided-password' },
    },
    {
      name: 'the password is blank',
      credentials: { SEED_ADMIN_EMAIL: 'admin@example.com', SEED_ADMIN_PASSWORD: '  ' },
    },
  ])('fails before database access when $name in production', async ({ credentials }) => {
    await expect(seed({ NODE_ENV: 'production', ...credentials })).rejects.toThrow(
      'SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD are required to run the seed script.'
    );

    expect(mocks.connectDB).not.toHaveBeenCalled();
    expect(mocks.findAdmin).not.toHaveBeenCalled();
    expect(mocks.createAdmin).not.toHaveBeenCalled();
  });
});
