import { Pattern } from '../models/Pattern.js';
import { Project } from '../models/Project.js';
import { validateUploadedImage } from '../middleware/uploadMiddleware.js';
import { uploadImageBuffer, deleteStoredMedia } from '../services/mediaService.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { assertValidObjectId } from '../validators/requestValidators.js';

function parseScalingInfo(body) {
  let raw = body?.scalingInfo;
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw);
    } catch {
      raw = {};
    }
  }
  const scale = Number(raw?.scale ?? body?.scale ?? 1);
  const repeat = raw?.repeat ?? body?.repeat ?? 'repeat';

  if (!Number.isFinite(scale) || scale < 0.1 || scale > 10) {
    throw new AppError(422, 'Pattern scale must be between 0.1 and 10');
  }
  if (!['repeat', 'repeat-x', 'repeat-y', 'no-repeat'].includes(repeat)) {
    throw new AppError(422, 'Invalid pattern repeat mode');
  }
  return { scale, repeat };
}

export async function getPatterns(req, res, next) {
  try {
    const includeInactive = req.user?.role === 'admin' && req.query.includeInactive === 'true';
    const filter = includeInactive ? {} : { isActive: true };

    if (req.query.category) {
      filter.category = String(req.query.category).trim();
    }

    const patterns = await Pattern.find(filter).sort({ name: 1 }).lean();
    return sendSuccess(res, 200, 'Patterns retrieved successfully', { patterns });
  } catch (err) {
    return next(err);
  }
}

export async function getPatternById(req, res, next) {
  try {
    const { patternId } = req.params;
    assertValidObjectId(patternId, 'patternId');

    const pattern = await Pattern.findById(patternId).lean();
    if (!pattern) {
      throw new AppError(404, 'Pattern not found');
    }

    return sendSuccess(res, 200, 'Pattern retrieved successfully', { pattern });
  } catch (err) {
    return next(err);
  }
}

export async function createPattern(req, res, next) {
  let uploaded = null;
  try {
    if (!req.file) {
      throw new AppError(400, 'Pattern image file is required');
    }

    const { name, description, category } = req.body || {};
    if (typeof name !== 'string' || !name.trim()) {
      throw new AppError(400, 'Pattern name is required');
    }
    if (typeof category !== 'string' || !category.trim()) {
      throw new AppError(400, 'Pattern category is required');
    }

    const scalingInfo = parseScalingInfo(req.body);

    const imageMeta = await validateUploadedImage(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype,
      { minDimension: 16 }
    );

    uploaded = await uploadImageBuffer(req.file.buffer, {
      folder: 'patterns',
      format: imageMeta.format,
    });

    const pattern = await Pattern.create({
      name: name.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      category: category.trim(),
      imageUrl: uploaded.url,
      publicId: uploaded.publicId,
      dimensions: { width: imageMeta.width, height: imageMeta.height },
      scalingInfo,
      isActive: true,
    });

    return sendSuccess(res, 201, 'Pattern created successfully', { pattern });
  } catch (err) {
    if (uploaded?.publicId) {
      await deleteStoredMedia(uploaded.publicId);
    }
    return next(err);
  }
}

export async function updatePattern(req, res, next) {
  let uploaded = null;
  try {
    const { patternId } = req.params;
    assertValidObjectId(patternId, 'patternId');

    const pattern = await Pattern.findById(patternId);
    if (!pattern) {
      throw new AppError(404, 'Pattern not found');
    }

    const { name, description, category, isActive } = req.body || {};

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        throw new AppError(400, 'Pattern name cannot be empty');
      }
      pattern.name = name.trim();
    }

    if (description !== undefined) {
      pattern.description = String(description).trim();
    }

    if (category !== undefined) {
      if (typeof category !== 'string' || !category.trim()) {
        throw new AppError(400, 'Pattern category cannot be empty');
      }
      pattern.category = category.trim();
    }

    if (req.body?.scalingInfo !== undefined || req.body?.scale !== undefined || req.body?.repeat !== undefined) {
      pattern.scalingInfo = parseScalingInfo(req.body);
    }

    if (typeof isActive === 'boolean' || isActive === 'true' || isActive === 'false') {
      pattern.isActive = isActive === true || isActive === 'true';
    }

    if (req.file) {
      const imageMeta = await validateUploadedImage(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype,
        { minDimension: 16 }
      );
      uploaded = await uploadImageBuffer(req.file.buffer, {
        folder: 'patterns',
        format: imageMeta.format,
      });
      const oldPublicId = pattern.publicId;
      pattern.imageUrl = uploaded.url;
      pattern.publicId = uploaded.publicId;
      pattern.dimensions = { width: imageMeta.width, height: imageMeta.height };
      await pattern.save();
      if (oldPublicId) await deleteStoredMedia(oldPublicId);
    } else {
      await pattern.save();
    }

    return sendSuccess(res, 200, 'Pattern updated successfully', { pattern });
  } catch (err) {
    if (uploaded?.publicId) {
      await deleteStoredMedia(uploaded.publicId);
    }
    return next(err);
  }
}

export async function removePattern(req, res, next) {
  try {
    const { patternId } = req.params;
    assertValidObjectId(patternId, 'patternId');

    const pattern = await Pattern.findById(patternId);
    if (!pattern) {
      throw new AppError(404, 'Pattern not found');
    }

    const isReferenced = await Project.exists({
      $or: [
        { 'wallSelection.regions.appliedSettings.patternId': pattern._id },
        { 'savedDesigns.wallSelection.regions.appliedSettings.patternId': pattern._id },
      ],
    });

    if (isReferenced) {
      pattern.isActive = false;
      await pattern.save();
      return sendSuccess(
        res,
        200,
        'Pattern is referenced by saved designs and has been deactivated to preserve history',
        { pattern, action: 'deactivated' }
      );
    }

    const oldPublicId = pattern.publicId;
    await pattern.deleteOne();
    if (oldPublicId) {
      await deleteStoredMedia(oldPublicId);
    }

    return sendSuccess(res, 200, 'Pattern deleted permanently', {
      patternId: pattern._id,
      action: 'deleted',
    });
  } catch (err) {
    return next(err);
  }
}
