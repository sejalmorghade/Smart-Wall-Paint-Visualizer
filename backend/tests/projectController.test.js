import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  validateUploadedImage: vi.fn(),
  uploadImageBuffer: vi.fn(),
  deleteStoredMedia: vi.fn(),
}));

vi.mock('../models/Project.js', () => ({
  Project: { create: mocks.create },
}));

vi.mock('../middleware/uploadMiddleware.js', () => ({
  validateUploadedImage: mocks.validateUploadedImage,
}));

vi.mock('../services/mediaService.js', () => ({
  uploadImageBuffer: mocks.uploadImageBuffer,
  deleteStoredMedia: mocks.deleteStoredMedia,
}));

import { createProject } from '../controllers/projectController.js';

describe('createProject media cleanup', () => {
  beforeEach(() => {
    mocks.create.mockReset().mockRejectedValue(new Error('database write failed'));
    mocks.validateUploadedImage.mockReset().mockResolvedValue({
      format: 'png',
      width: 120,
      height: 120,
    });
    mocks.uploadImageBuffer.mockReset().mockResolvedValue({
      url: '/uploads/rooms/test.png',
      publicId: 'local:rooms/test.png',
    });
    mocks.deleteStoredMedia.mockReset().mockResolvedValue(undefined);
  });

  it('removes uploaded media when project persistence fails and forwards the original error', async () => {
    const req = {
      file: { buffer: Buffer.from('image'), originalname: 'room.png', mimetype: 'image/png' },
      body: { ownershipConfirmed: 'true' },
      user: { _id: 'user-id' },
    };
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    const next = vi.fn();

    await createProject(req, res, next);

    expect(mocks.deleteStoredMedia).toHaveBeenCalledWith('local:rooms/test.png');
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ message: 'database write failed' }));
  });
});
