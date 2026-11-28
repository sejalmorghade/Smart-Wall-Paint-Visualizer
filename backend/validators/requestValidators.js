import mongoose from 'mongoose';
import { Color } from '../models/Color.js';
import { Pattern } from '../models/Pattern.js';
import { AppError } from '../utils/apiResponse.js';
import { PASSWORD_MIN_LENGTH, SUPPORTED_FINISHES } from '../utils/defaults.js';

export function assertValidObjectId(id, label = 'ID') {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(400, `Invalid ${label}`);
  }
}

export function validateEmail(email) {
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw new AppError(400, 'Please enter a valid email address');
  }
  return email.trim().toLowerCase();
}

export function validatePassword(password) {
  if (typeof password !== 'string' || password.length < PASSWORD_MIN_LENGTH) {
    throw new AppError(400, `Password must be at least ${PASSWORD_MIN_LENGTH} characters long`);
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    throw new AppError(400, 'Password must contain at least one letter and one number');
  }
}

export function hexToRgb(hex) {
  const clean = String(hex).trim().replace(/^#/, '');
  if (!/^[0-9A-Fa-f]{6}$/.test(clean)) {
    throw new AppError(422, 'HEX code must be in #RRGGBB format');
  }
  return {
    hexCode: `#${clean.toUpperCase()}`,
    rgb: {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    },
  };
}

export async function validateAppliedSettings(settings, { allowInactiveExisting = false } = {}) {
  if (!settings || typeof settings !== 'object') {
    throw new AppError(422, 'appliedSettings must be an object');
  }

  const colorId = settings.colorId || null;
  const patternId = settings.patternId || null;

  if (colorId && patternId) {
    throw new AppError(422, 'A wall region cannot have both a colour and a pattern at the same time');
  }

  const opacity = settings.opacity ?? 0.75;
  if (typeof opacity !== 'number' || !Number.isFinite(opacity) || opacity < 0 || opacity > 1) {
    throw new AppError(422, 'Opacity must be a number between 0 and 1');
  }

  let validatedFinish = null;

  if (colorId) {
    assertValidObjectId(colorId, 'colorId');
    const color = await Color.findById(colorId).lean();
    if (!color || (!allowInactiveExisting && !color.isActive)) {
      throw new AppError(422, 'Selected paint colour is unavailable or does not exist');
    }
    if (settings.finish !== null && settings.finish !== undefined) {
      if (!SUPPORTED_FINISHES.includes(settings.finish) || !color.finishes.includes(settings.finish)) {
        throw new AppError(422, 'Selected paint finish is not supported for this colour');
      }
      validatedFinish = settings.finish;
    } else {
      validatedFinish = color.finishes[0] || 'matte';
    }
  }

  if (patternId) {
    assertValidObjectId(patternId, 'patternId');
    const pattern = await Pattern.findById(patternId).lean();
    if (!pattern || (!allowInactiveExisting && !pattern.isActive)) {
      throw new AppError(422, 'Selected design pattern is unavailable or does not exist');
    }
    validatedFinish = null;
  }

  return {
    colorId: colorId ? new mongoose.Types.ObjectId(colorId) : null,
    patternId: patternId ? new mongoose.Types.ObjectId(patternId) : null,
    opacity,
    finish: validatedFinish,
    // Keep brightnessLevel null in Phase 1 per approved decision
    brightnessLevel: null,
  };
}

function areDistinctPoints(points) {
  const unique = new Set(points.map((p) => `${p.x.toFixed(5)},${p.y.toFixed(5)}`));
  return unique.size >= 3;
}

export async function validateWallSelection(wallSelection, configs, { requireNonEmpty = false, allowInactiveExisting = false } = {}) {
  if (!wallSelection || typeof wallSelection !== 'object') {
    throw new AppError(422, 'wallSelection payload must be an object');
  }

  const coordinateVersion = Number(wallSelection.coordinateVersion || 1);
  if (!Number.isInteger(coordinateVersion) || coordinateVersion < 1) {
    throw new AppError(422, 'Invalid coordinateVersion');
  }

  const regions = wallSelection.regions;
  if (!Array.isArray(regions)) {
    throw new AppError(422, 'wallSelection.regions must be an array');
  }

  if (requireNonEmpty && regions.length === 0) {
    throw new AppError(422, 'At least one selected wall region is required');
  }

  const minBrush = Number(configs.minBrushSize) || 0.003;
  const maxBrush = Number(configs.maxBrushSize) || 0.15;
  const seenRegionIds = new Set();
  const sanitizedRegions = [];

  for (const region of regions) {
    if (!region || typeof region !== 'object') {
      throw new AppError(422, 'Each wall region must be an object');
    }
    if (typeof region.regionId !== 'string' || !region.regionId.trim()) {
      throw new AppError(422, 'Each wall region must have a valid regionId');
    }
    const regionId = region.regionId.trim();
    if (seenRegionIds.has(regionId)) {
      throw new AppError(422, `Duplicate regionId: ${regionId}`);
    }
    seenRegionIds.add(regionId);

    if (!['brush', 'polygon'].includes(region.type)) {
      throw new AppError(422, 'Region type must be brush or polygon');
    }

    if (!Array.isArray(region.points) || region.points.length === 0) {
      throw new AppError(422, `Region ${regionId} must include selection points`);
    }

    const sanitizedPoints = region.points.map((pt) => {
      if (
        !pt ||
        typeof pt.x !== 'number' ||
        typeof pt.y !== 'number' ||
        !Number.isFinite(pt.x) ||
        !Number.isFinite(pt.y) ||
        pt.x < 0 ||
        pt.x > 1 ||
        pt.y < 0 ||
        pt.y > 1
      ) {
        throw new AppError(422, `Region ${regionId} contains invalid normalized coordinates (must be 0..1)`);
      }
      return { x: pt.x, y: pt.y };
    });

    let brushSize = null;
    if (region.type === 'brush') {
      if (
        typeof region.brushSize !== 'number' ||
        !Number.isFinite(region.brushSize) ||
        region.brushSize < minBrush ||
        region.brushSize > maxBrush
      ) {
        throw new AppError(422, `Brush size must be between ${minBrush} and ${maxBrush}`);
      }
      brushSize = region.brushSize;
    } else if (region.type === 'polygon') {
      if (sanitizedPoints.length < 3 || !areDistinctPoints(sanitizedPoints)) {
        throw new AppError(422, 'Polygon selection must contain at least 3 distinct points');
      }
    }

    const sanitizedSettings = await validateAppliedSettings(
      region.appliedSettings || {},
      { allowInactiveExisting }
    );

    sanitizedRegions.push({
      regionId,
      type: region.type,
      points: sanitizedPoints,
      brushSize,
      appliedSettings: sanitizedSettings,
    });
  }

  return {
    coordinateVersion,
    regions: sanitizedRegions,
  };
}
