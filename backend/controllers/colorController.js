import { Color } from '../models/Color.js';
import { Project } from '../models/Project.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { SUPPORTED_FINISHES } from '../utils/defaults.js';
import { assertValidObjectId, hexToRgb } from '../validators/requestValidators.js';

function sanitizeStringArray(val, fallback = []) {
  if (Array.isArray(val)) {
    return val.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof val === 'string') {
    return val
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return fallback;
}

export async function getColors(req, res, next) {
  try {
    const includeInactive = req.user?.role === 'admin' && req.query.includeInactive === 'true';
    const filter = includeInactive ? {} : { isActive: true };

    if (req.query.search) {
      const q = String(req.query.search).trim();
      if (q) {
        filter.$or = [
          { name: { $regex: q, $options: 'i' } },
          { brand: { $regex: q, $options: 'i' } },
          { hexCode: { $regex: q, $options: 'i' } },
        ];
      }
    }

    if (req.query.category) {
      filter.categories = String(req.query.category).trim();
    }

    const colors = await Color.find(filter).sort({ name: 1 }).lean();
    return sendSuccess(res, 200, 'Paint colours retrieved successfully', { colors });
  } catch (err) {
    return next(err);
  }
}

export async function getColorById(req, res, next) {
  try {
    const { colorId } = req.params;
    assertValidObjectId(colorId, 'colorId');

    const color = await Color.findById(colorId).lean();
    if (!color) {
      throw new AppError(404, 'Paint colour not found');
    }

    return sendSuccess(res, 200, 'Paint colour retrieved successfully', { color });
  } catch (err) {
    return next(err);
  }
}

export async function createColor(req, res, next) {
  try {
    const { name, hexCode, brand, finishes, categories, swatchImageUrl } = req.body || {};

    if (typeof name !== 'string' || !name.trim()) {
      throw new AppError(400, 'Colour name is required');
    }
    if (typeof brand !== 'string' || !brand.trim()) {
      throw new AppError(400, 'Brand or manufacturer is required');
    }

    const parsedHex = hexToRgb(hexCode);
    const cleanFinishes = sanitizeStringArray(finishes, ['matte']).filter((f) =>
      SUPPORTED_FINISHES.includes(f)
    );
    if (cleanFinishes.length === 0) {
      throw new AppError(422, `Finishes must include at least one of: ${SUPPORTED_FINISHES.join(', ')}`);
    }

    const cleanCategories = sanitizeStringArray(categories, ['Neutral']);

    const color = await Color.create({
      name: name.trim(),
      hexCode: parsedHex.hexCode,
      rgb: parsedHex.rgb,
      brand: brand.trim(),
      finishes: cleanFinishes,
      categories: cleanCategories.length ? cleanCategories : ['Neutral'],
      swatchImageUrl: typeof swatchImageUrl === 'string' && swatchImageUrl.trim() ? swatchImageUrl.trim() : null,
      isActive: true,
    });

    return sendSuccess(res, 201, 'Paint colour created successfully', { color });
  } catch (err) {
    return next(err);
  }
}

export async function updateColor(req, res, next) {
  try {
    const { colorId } = req.params;
    assertValidObjectId(colorId, 'colorId');

    const color = await Color.findById(colorId);
    if (!color) {
      throw new AppError(404, 'Paint colour not found');
    }

    const { name, hexCode, brand, finishes, categories, swatchImageUrl, isActive } = req.body || {};

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        throw new AppError(400, 'Colour name cannot be empty');
      }
      color.name = name.trim();
    }

    if (brand !== undefined) {
      if (typeof brand !== 'string' || !brand.trim()) {
        throw new AppError(400, 'Brand cannot be empty');
      }
      color.brand = brand.trim();
    }

    if (hexCode !== undefined) {
      const parsedHex = hexToRgb(hexCode);
      color.hexCode = parsedHex.hexCode;
      color.rgb = parsedHex.rgb;
    }

    if (finishes !== undefined) {
      const cleanFinishes = sanitizeStringArray(finishes).filter((f) =>
        SUPPORTED_FINISHES.includes(f)
      );
      if (cleanFinishes.length === 0) {
        throw new AppError(422, `Finishes must include at least one of: ${SUPPORTED_FINISHES.join(', ')}`);
      }
      color.finishes = cleanFinishes;
    }

    if (categories !== undefined) {
      const cleanCategories = sanitizeStringArray(categories);
      color.categories = cleanCategories.length ? cleanCategories : ['Neutral'];
    }

    if (swatchImageUrl !== undefined) {
      color.swatchImageUrl = swatchImageUrl ? String(swatchImageUrl).trim() : null;
    }

    if (typeof isActive === 'boolean') {
      color.isActive = isActive;
    }

    await color.save();
    return sendSuccess(res, 200, 'Paint colour updated successfully', { color });
  } catch (err) {
    return next(err);
  }
}

export async function removeColor(req, res, next) {
  try {
    const { colorId } = req.params;
    assertValidObjectId(colorId, 'colorId');

    const color = await Color.findById(colorId);
    if (!color) {
      throw new AppError(404, 'Paint colour not found');
    }

    const isReferenced = await Project.exists({
      $or: [
        { 'wallSelection.regions.appliedSettings.colorId': color._id },
        { 'savedDesigns.wallSelection.regions.appliedSettings.colorId': color._id },
      ],
    });

    if (isReferenced) {
      color.isActive = false;
      await color.save();
      return sendSuccess(
        res,
        200,
        'Colour is referenced by saved designs and has been deactivated to preserve history',
        { color, action: 'deactivated' }
      );
    }

    await color.deleteOne();
    return sendSuccess(res, 200, 'Paint colour deleted permanently', {
      colorId: color._id,
      action: 'deleted',
    });
  } catch (err) {
    return next(err);
  }
}
