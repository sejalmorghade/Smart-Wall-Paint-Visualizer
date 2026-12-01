import crypto from 'node:crypto';
import { Project } from '../models/Project.js';
import { Color } from '../models/Color.js';
import { Pattern } from '../models/Pattern.js';
import { validateUploadedImage } from '../middleware/uploadMiddleware.js';
import { uploadImageBuffer, deleteStoredMedia } from '../services/mediaService.js';
import { getConfigMap } from '../services/configService.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import {
  assertValidObjectId,
  validateAppliedSettings,
  validateWallSelection,
} from '../validators/requestValidators.js';

function assertProjectAccess(project, user) {
  if (!project) {
    throw new AppError(404, 'Project not found');
  }
  const isOwner = project.userId.toString() === user._id.toString();
  const isAdmin = user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError(403, 'You do not have permission to access this project');
  }
}

function assertOwnershipConfirmedForSave(project, req) {
  if (project.ownershipConfirmed === true) return;
  if (req.body?.ownershipConfirmed !== true && req.body?.ownershipConfirmed !== 'true') {
    throw new AppError(
      422,
      'Confirm that you own or have permission to use this image before saving a new design'
    );
  }
  project.ownershipConfirmed = true;
  project.ownershipConfirmedAt = new Date();
}

async function attachCatalogLookup(projectObj) {
  const colorIds = new Set();
  const patternIds = new Set();

  const collectFromSelection = (sel) => {
    for (const r of sel?.regions || []) {
      if (r.appliedSettings?.colorId) colorIds.add(String(r.appliedSettings.colorId));
      if (r.appliedSettings?.patternId) patternIds.add(String(r.appliedSettings.patternId));
    }
  };

  collectFromSelection(projectObj.wallSelection);
  for (const d of projectObj.savedDesigns || []) {
    collectFromSelection(d.wallSelection);
  }

  const [colors, patterns] = await Promise.all([
    colorIds.size ? Color.find({ _id: { $in: [...colorIds] } }).lean() : [],
    patternIds.size ? Pattern.find({ _id: { $in: [...patternIds] } }).lean() : [],
  ]);

  return {
    colorsById: Object.fromEntries(colors.map((c) => [String(c._id), c])),
    patternsById: Object.fromEntries(patterns.map((p) => [String(p._id), p])),
  };
}

export async function createProject(req, res, next) {
  let uploaded = null;
  try {
    if (!req.file) {
      throw new AppError(400, 'Room image file is required');
    }
    if (req.body?.ownershipConfirmed !== true && req.body?.ownershipConfirmed !== 'true') {
      throw new AppError(422, 'Confirm that you own or have permission to use this image');
    }

    const rawName = req.body?.projectName;
    const projectName =
      typeof rawName === 'string' && rawName.trim().length > 0
        ? rawName.trim().slice(0, 100)
        : `Room Project ${new Date().toLocaleDateString('en-US')}`;

    const imageMeta = await validateUploadedImage(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype,
      { minDimension: 100 }
    );

    uploaded = await uploadImageBuffer(req.file.buffer, {
      folder: 'rooms',
      format: imageMeta.format,
    });

    const project = await Project.create({
      userId: req.user._id,
      ownershipConfirmed: true,
      ownershipConfirmedAt: new Date(),
      projectName,
      originalImageUrl: uploaded.url,
      originalImagePublicId: uploaded.publicId,
      imageWidth: imageMeta.width,
      imageHeight: imageMeta.height,
      wallSelection: { coordinateVersion: 1, regions: [] },
      savedDesigns: [],
    });

    return sendSuccess(res, 201, 'Room image uploaded and project created', {
      project,
    });
  } catch (err) {
    if (uploaded?.publicId) {
      await deleteStoredMedia(uploaded.publicId);
    }
    return next(err);
  }
}

export async function getUserProjects(req, res, next) {
  try {
    const projects = await Project.find({ userId: req.user._id })
      .sort({ updatedAt: -1 })
      .lean();

    return sendSuccess(res, 200, 'Projects retrieved successfully', { projects });
  } catch (err) {
    return next(err);
  }
}

export async function getProjectById(req, res, next) {
  try {
    const { projectId } = req.params;
    assertValidObjectId(projectId, 'projectId');

    const project = await Project.findById(projectId).lean();
    assertProjectAccess(project, req.user);

    const catalogRefs = await attachCatalogLookup(project);

    return sendSuccess(res, 200, 'Project retrieved successfully', {
      project,
      catalogRefs,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateWallSelection(req, res, next) {
  try {
    const { projectId } = req.params;
    assertValidObjectId(projectId, 'projectId');

    const project = await Project.findById(projectId);
    assertProjectAccess(project, req.user);
    assertOwnershipConfirmedForSave(project, req);

    const configs = await getConfigMap();
    const sanitized = await validateWallSelection(req.body, configs, {
      requireNonEmpty: false,
      allowInactiveExisting: true,
    });

    project.wallSelection = sanitized;
    await project.save();

    return sendSuccess(res, 200, 'Wall selection updated successfully', {
      wallSelection: project.wallSelection,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateRegionSettings(req, res, next) {
  try {
    const { projectId, regionId } = req.params;
    assertValidObjectId(projectId, 'projectId');

    if (!regionId || typeof regionId !== 'string') {
      throw new AppError(400, 'Valid regionId is required');
    }

    const project = await Project.findById(projectId);
    assertProjectAccess(project, req.user);

    const region = project.wallSelection.regions.find((r) => r.regionId === regionId);
    if (!region) {
      throw new AppError(404, `Wall region '${regionId}' not found in project`);
    }

    const sanitizedSettings = await validateAppliedSettings(req.body);
    region.appliedSettings = sanitizedSettings;
    await project.save();

    return sendSuccess(res, 200, 'Region paint settings updated successfully', {
      region,
    });
  } catch (err) {
    return next(err);
  }
}

export async function saveDesignVersion(req, res, next) {
  let uploaded = null;
  try {
    const { projectId } = req.params;
    assertValidObjectId(projectId, 'projectId');

    const project = await Project.findById(projectId);
    assertProjectAccess(project, req.user);
    assertOwnershipConfirmedForSave(project, req);

    if (!req.file) {
      throw new AppError(400, 'Generated final design image is required');
    }

    const designName = req.body?.designName;
    if (typeof designName !== 'string' || designName.trim().length < 1 || designName.trim().length > 100) {
      throw new AppError(400, 'Design name must be between 1 and 100 characters');
    }

    let parsedSelection;
    try {
      parsedSelection =
        typeof req.body?.wallSelection === 'string'
          ? JSON.parse(req.body.wallSelection)
          : req.body?.wallSelection;
    } catch {
      throw new AppError(400, 'wallSelection must be valid JSON');
    }

    const configs = await getConfigMap();
    const sanitizedSelection = await validateWallSelection(parsedSelection, configs, {
      requireNonEmpty: true,
      allowInactiveExisting: true,
    });

    const imageMeta = await validateUploadedImage(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype,
      { minDimension: 100 }
    );

    uploaded = await uploadImageBuffer(req.file.buffer, {
      folder: 'designs',
      format: imageMeta.format,
    });

    const savedDesign = {
      designId: crypto.randomUUID(),
      designName: designName.trim(),
      wallSelection: sanitizedSelection,
      finalImageUrl: uploaded.url,
      finalImagePublicId: uploaded.publicId,
      createdAt: new Date(),
    };

    // Preserve previous saved designs and keep current working selection synced
    project.wallSelection = sanitizedSelection;
    project.savedDesigns.push(savedDesign);
    await project.save();

    return sendSuccess(res, 201, 'Design saved successfully', {
      savedDesign,
      projectId: project._id,
    });
  } catch (err) {
    if (uploaded?.publicId) {
      await deleteStoredMedia(uploaded.publicId);
    }
    return next(err);
  }
}

export async function getSavedDesigns(req, res, next) {
  try {
    const { projectId } = req.params;
    assertValidObjectId(projectId, 'projectId');

    const project = await Project.findById(projectId).lean();
    assertProjectAccess(project, req.user);

    return sendSuccess(res, 200, 'Saved designs retrieved successfully', {
      projectId: project._id,
      projectName: project.projectName,
      originalImageUrl: project.originalImageUrl,
      savedDesigns: project.savedDesigns || [],
    });
  } catch (err) {
    return next(err);
  }
}

export async function getSavedDesignById(req, res, next) {
  try {
    const { projectId, designId } = req.params;
    assertValidObjectId(projectId, 'projectId');

    const project = await Project.findById(projectId).lean();
    assertProjectAccess(project, req.user);

    const savedDesign = (project.savedDesigns || []).find((d) => d.designId === designId);
    if (!savedDesign) {
      throw new AppError(404, 'Saved design not found');
    }

    const catalogRefs = await attachCatalogLookup({
      wallSelection: savedDesign.wallSelection,
      savedDesigns: [],
    });

    return sendSuccess(res, 200, 'Saved design retrieved successfully', {
      project: {
        _id: project._id,
        projectName: project.projectName,
        originalImageUrl: project.originalImageUrl,
        imageWidth: project.imageWidth,
        imageHeight: project.imageHeight,
      },
      savedDesign,
      catalogRefs,
    });
  } catch (err) {
    return next(err);
  }
}
