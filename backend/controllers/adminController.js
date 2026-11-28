import { Project } from '../models/Project.js';
import { UserSession } from '../models/UserSession.js';
import { UserFeedback } from '../models/UserFeedback.js';
import { SystemConfig } from '../models/SystemConfig.js';
import { ensureDefaultConfigs } from '../services/configService.js';
import { closeExpiredSessions } from '../services/sessionService.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { assertValidObjectId } from '../validators/requestValidators.js';

const CONFIG_RULES = {
  maxUploadSizeMB: { min: 1, max: 25, integer: true },
  maxImageWidth: { min: 500, max: 8192, integer: true },
  maxImageHeight: { min: 500, max: 8192, integer: true },
  sessionInactivityMinutes: { min: 5, max: 240, integer: true },
  minBrushSize: { min: 0.001, max: 0.05, integer: false },
  maxBrushSize: { min: 0.05, max: 0.5, integer: false },
};

export async function getAdminDashboard(_req, res, next) {
  try {
    await closeExpiredSessions();

    const [
      totalRoomImagesUploaded,
      savedDesignsAgg,
      sessionAgg,
      feedbackAgg,
    ] = await Promise.all([
      Project.countDocuments(),
      Project.aggregate([
        { $project: { count: { $size: { $ifNull: ['$savedDesigns', []] } } } },
        { $group: { _id: null, total: { $sum: '$count' } } },
      ]),
      UserSession.aggregate([
        { $match: { endedAt: { $ne: null }, durationSeconds: { $ne: null } } },
        {
          $group: {
            _id: null,
            avgDuration: { $avg: '$durationSeconds' },
            completedCount: { $sum: 1 },
          },
        },
      ]),
      UserFeedback.aggregate([
        {
          $group: {
            _id: null,
            avgRating: { $avg: '$rating' },
            totalCount: { $sum: 1 },
          },
        },
      ]),
    ]);

    const totalDesignsSaved = savedDesignsAgg[0]?.total || 0;
    const averageSessionDurationSeconds = sessionAgg[0]?.avgDuration
      ? Math.round(sessionAgg[0].avgDuration)
      : 0;
    const averageSatisfactionRating = feedbackAgg[0]?.avgRating
      ? Number(feedbackAgg[0].avgRating.toFixed(2))
      : 0;
    const totalFeedbackSubmissions = feedbackAgg[0]?.totalCount || 0;

    return sendSuccess(res, 200, 'Dashboard data retrieved successfully', {
      totalRoomImagesUploaded,
      totalDesignsSaved,
      averageSessionDurationSeconds,
      averageSatisfactionRating,
      totalFeedbackSubmissions,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminActivity(_req, res, next) {
  try {
    await closeExpiredSessions();

    const [sessions, projects, recentFeedback] = await Promise.all([
      UserSession.find({})
        .sort({ startedAt: -1 })
        .limit(50)
        .populate('userId', 'name email role')
        .lean(),
      Project.find({})
        .sort({ createdAt: -1 })
        .limit(50)
        .populate('userId', 'name email role')
        .lean(),
      UserFeedback.find({})
        .sort({ createdAt: -1 })
        .limit(20)
        .populate('userId', 'name email role')
        .lean(),
    ]);

    const activities = [];

    for (const s of sessions) {
      if (!s.userId) continue;
      activities.push({
        id: `session-start-${s._id}`,
        userName: s.userId.name,
        userEmail: s.userId.email,
        userRole: s.userId.role,
        activityType: 'session_started',
        description: 'Logged in to WallPalette',
        timestamp: s.startedAt,
      });
      if (s.endedAt) {
        activities.push({
          id: `session-end-${s._id}`,
          userName: s.userId.name,
          userEmail: s.userId.email,
          userRole: s.userId.role,
          activityType: 'session_ended',
          description:
            s.endReason === 'inactivity_timeout'
              ? `Session closed by inactivity timeout (${s.durationSeconds ?? 0}s)`
              : `Logged out (${s.durationSeconds ?? 0}s)`,
          timestamp: s.endedAt,
        });
      }
    }

    for (const p of projects) {
      if (!p.userId) continue;
      activities.push({
        id: `upload-${p._id}`,
        userName: p.userId.name,
        userEmail: p.userId.email,
        userRole: p.userId.role,
        activityType: 'image_uploaded',
        description: `Uploaded room image for "${p.projectName}"`,
        timestamp: p.createdAt,
      });
      for (const d of p.savedDesigns || []) {
        activities.push({
          id: `save-${p._id}-${d.designId}`,
          userName: p.userId.name,
          userEmail: p.userId.email,
          userRole: p.userId.role,
          activityType: 'design_saved',
          description: `Saved design "${d.designName}" in "${p.projectName}"`,
          timestamp: d.createdAt,
        });
      }
    }

    for (const fb of recentFeedback) {
      if (!fb.userId) continue;
      activities.push({
        id: `feedback-${fb._id}`,
        userName: fb.userId.name,
        userEmail: fb.userId.email,
        userRole: fb.userId.role,
        activityType: 'feedback_submitted',
        description: `Submitted satisfaction rating (${fb.rating}/5)`,
        timestamp: fb.createdAt,
      });
    }

    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    return sendSuccess(res, 200, 'Recorded user activity retrieved successfully', {
      activities: activities.slice(0, 100),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminSavedDesigns(_req, res, next) {
  try {
    const projects = await Project.find({ 'savedDesigns.0': { $exists: true } })
      .populate('userId', 'name email')
      .sort({ updatedAt: -1 })
      .lean();

    const savedDesigns = [];
    for (const p of projects) {
      for (const d of p.savedDesigns || []) {
        savedDesigns.push({
          projectId: p._id,
          projectName: p.projectName,
          designId: d.designId,
          designName: d.designName,
          finalImageUrl: d.finalImageUrl,
          originalImageUrl: p.originalImageUrl,
          regionCount: d.wallSelection?.regions?.length || 0,
          ownerName: p.userId?.name || 'Unknown User',
          ownerEmail: p.userId?.email || '',
          createdAt: d.createdAt,
        });
      }
    }

    savedDesigns.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return sendSuccess(res, 200, 'Saved designs overview retrieved successfully', {
      savedDesigns,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getSystemConfigurations(_req, res, next) {
  try {
    await ensureDefaultConfigs();
    const configurations = await SystemConfig.find({})
      .sort({ key: 1 })
      .populate('updatedBy', 'name email')
      .lean();

    return sendSuccess(res, 200, 'System configurations retrieved successfully', {
      configurations,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateSystemConfiguration(req, res, next) {
  try {
    const { configId } = req.params;
    assertValidObjectId(configId, 'configId');

    const config = await SystemConfig.findById(configId);
    if (!config) {
      throw new AppError(404, 'System configuration not found');
    }

    const rule = CONFIG_RULES[config.key];
    if (!rule) {
      throw new AppError(403, 'This configuration key is not editable through the interface');
    }

    const numVal = Number(req.body?.value);
    if (!Number.isFinite(numVal) || numVal < rule.min || numVal > rule.max) {
      throw new AppError(422, `${config.key} must be between ${rule.min} and ${rule.max}`);
    }
    if (rule.integer && !Number.isInteger(numVal)) {
      throw new AppError(422, `${config.key} must be a whole number`);
    }

    config.value = numVal;
    config.updatedBy = req.user._id;
    await config.save();

    return sendSuccess(res, 200, 'System configuration updated successfully', {
      configuration: config,
    });
  } catch (err) {
    return next(err);
  }
}
