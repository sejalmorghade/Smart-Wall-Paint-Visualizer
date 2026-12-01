import { afterEach, describe, it, expect, vi } from 'vitest';
import {
  clientToNormalizedPoint,
  computeDisplayDimensions,
  loadCrossOriginImage,
} from '../src/utils/canvasEngine.js';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Canvas Coordinate Normalization & Scaling', () => {
  it('preserves aspect ratio in computeDisplayDimensions', () => {
    const dims = computeDisplayDimensions(2000, 1000, 800, 600);
    expect(dims).toEqual({ width: 800, height: 400 });

    const small = computeDisplayDimensions(400, 300, 800, 600);
    expect(small).toEqual({ width: 400, height: 300 });
  });

  it('converts client pointer coordinates to clamped normalized (0..1) coordinates', () => {
    const mockCanvas = {
      getBoundingClientRect: () => ({ left: 100, top: 50, width: 400, height: 200 }),
    };

    expect(clientToNormalizedPoint(300, 150, mockCanvas)).toEqual({ x: 0.5, y: 0.5 });
    expect(clientToNormalizedPoint(50, 10, mockCanvas)).toEqual({ x: 0, y: 0 });
    expect(clientToNormalizedPoint(700, 400, mockCanvas)).toEqual({ x: 1, y: 1 });
  });

  it('loads project media with credentials for authenticated canvas access', async () => {
    const image = { crossOrigin: null, onload: null, onerror: null };
    Object.defineProperty(image, 'src', {
      set(value) {
        this.url = value;
        this.onload();
      },
    });
    vi.stubGlobal('Image', class { constructor() { return image; } });

    await expect(loadCrossOriginImage('/uploads/rooms/image.png')).resolves.toBe(image);
    expect(image.crossOrigin).toBe('use-credentials');
  });
});
