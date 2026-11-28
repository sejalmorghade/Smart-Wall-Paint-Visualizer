import { describe, it, expect } from 'vitest';
import {
  hexToRgb,
  validateEmail,
  validatePassword,
} from '../validators/requestValidators.js';
import { validateUploadedImage } from '../middleware/uploadMiddleware.js';

describe('Request Validators', () => {
  it('validates and normalizes email', () => {
    expect(validateEmail(' User@Example.COM ')).toBe('user@example.com');
    expect(() => validateEmail('not-an-email')).toThrow();
  });

  it('enforces minimum 8-char password with letter and number', () => {
    expect(() => validatePassword('StrongPass1')).not.toThrow();
    expect(() => validatePassword('short1')).toThrow();
    expect(() => validatePassword('onlyletters')).toThrow();
    expect(() => validatePassword('12345678')).toThrow();
  });

  it('converts valid HEX to RGB and rejects invalid HEX', () => {
    expect(hexToRgb('#c96f4a')).toEqual({
      hexCode: '#C96F4A',
      rgb: { r: 201, g: 111, b: 74 },
    });
    expect(() => hexToRgb('#ZZZZZZ')).toThrow();
  });
});

describe('Upload Image Signature Validation', () => {
  it('rejects disguised non-image file with .jpg extension', async () => {
    const fakeBuffer = Buffer.from('console.log("not a real jpeg");');
    await expect(
      validateUploadedImage(fakeBuffer, 'evil.jpg', 'image/jpeg')
    ).rejects.toThrow();
  });

  it('rejects empty buffer', async () => {
    await expect(
      validateUploadedImage(Buffer.alloc(0), 'empty.png', 'image/png')
    ).rejects.toThrow();
  });
});
