import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { Project } from '../models/Project.js';
import { User } from '../models/User.js';
import { UserSession } from '../models/UserSession.js';
import { UserFeedback } from '../models/UserFeedback.js';
import { SystemConfig } from '../models/SystemConfig.js';
import { ensureDefaultConfigs } from '../services/configService.js';
import { closeExpiredSessions } from '../services/sessionService.js';
import { closeUserSessions } from '../services/sessionService.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import {
  assertValidObjectId,
  validateEmail,
  validatePassword,
} from '../validators/requestValidators.js';

const CONFIG_RULES = {
  maxUploadSizeMB: { min: 1, max: 25, integer: true },
  maxImageWidth: { min: 500, max: 8192, integer: true },
  maxImageHeight: { min: 500, max: 8192, integer: true },
  sessionInactivityMinutes: { min: 5, max: 240, integer: true },
  minBrushSize: { min: 0.001, max: 0.05, integer: false },
  maxBrushSize: { min: 0.05, max: 0.5, integer: false },
};

const USER_FIELDS = new Set(['name', 'email', 'password', 'role']);

function getPagination(query) {
  const parsePositiveInteger = (value, fallback, name) => {
    if (value === undefined) return fallback;
    const number = Number(value);
    if (!Number.isInteger(number) || number < 1) {
      throw new AppError(400, `${name} must be a positive integer`);
    }
    return number;
  };
  const page = parsePositiveInteger(query.page, 1, 'Page');
  const requestedLimit = parsePositiveInteger(query.limit, 25, 'Limit');
  return { page, limit: Math.min(requestedLimit, 100) };
}

function validateUserName(name) {
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
    throw new AppError(422, 'Name must be between 2 and 80 characters');
  }
  return name.trim();
}

function validateUserRole(role) {
  if (!['user', 'admin'].includes(role)) {
    throw new AppError(422, 'Role must be user or admin');
  }
  return role;
}

function safeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function mapDuplicateEmailError(err) {
  if (err?.code === 11000 && err?.keyPattern?.email) {
    return new AppError(409, 'An account with this email address already exists');
  }
  return err;
}

async function supportsMongoTransactions() {
  try {
    const hello = await mongoose.connection.db.admin().hello();
    return Boolean(hello.setName);
  } catch {
    return false;
  }
}

async function hasUserReferences(userId, dbSession) {
  const options = dbSession ? { session: dbSession } : {};
  const [hasProjects, hasSessions, hasFeedback, hasConfigurations] = await Promise.all([
    Project.exists({ userId }, options),
    UserSession.exists({ userId }, options),
    UserFeedback.exists({ userId }, options),
    SystemConfig.exists({ updatedBy: userId }, options),
  ]);
  return hasProjects || hasSessions || hasFeedback || hasConfigurations;
}

function rejectReferencedUser() {
  return new AppError(
    409,
    'Cannot delete this user while associated projects, sessions, feedback, or configuration history remain'
  );
}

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

export async function getAdminUsers(req, res, next) {
  try {
    const { page, limit } = getPagination(req.query);
    const filter = {};
    if (req.query.role && req.query.role !== 'all') {
      filter.role = validateUserRole(req.query.role);
    }

    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    if (search) {
      if (search.length > 100) {
        throw new AppError(400, 'Search must not exceed 100 characters');
      }
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: escapedSearch, $options: 'i' } },
        { email: { $regex: escapedSearch, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('_id name email role createdAt updatedAt')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    const userIds = users.map((user) => user._id);
    const projectCounts = userIds.length
      ? await Project.aggregate([
          { $match: { userId: { $in: userIds } } },
          {
            $group: {
              _id: '$userId',
              count: { $sum: 1 },
              savedDesignCount: {
                $sum: { $size: { $ifNull: ['$savedDesigns', []] } },
              },
            },
          },
        ])
      : [];
    const projectsByUserId = new Map(
      projectCounts.map((entry) => [String(entry._id), entry])
    );

    return sendSuccess(res, 200, 'Users retrieved successfully', {
      users: users.map((user) => ({
        ...safeUser(user),
        projectCount: projectsByUserId.get(String(user._id))?.count || 0,
        savedDesignCount:
          projectsByUserId.get(String(user._id))?.savedDesignCount || 0,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminUserById(req, res, next) {
  try {
    const { userId } = req.params;
    assertValidObjectId(userId, 'userId');

    const user = await User.findById(userId)
      .select('_id name email role createdAt updatedAt')
      .lean();
    if (!user) {
      throw new AppError(404, 'User not found');
    }

    const [projectCount, savedDesignAgg, sessionCount, feedbackCount] = await Promise.all([
      Project.countDocuments({ userId }),
      Project.aggregate([
        { $match: { userId: user._id } },
        { $unwind: { path: '$savedDesigns', preserveNullAndEmptyArrays: false } },
        { $count: 'total' },
      ]),
      UserSession.countDocuments({ userId }),
      UserFeedback.countDocuments({ userId }),
    ]);

    return sendSuccess(res, 200, 'User details retrieved successfully', {
      user: {
        ...safeUser(user),
        projectCount,
        savedDesignCount: savedDesignAgg[0]?.total || 0,
        sessionCount,
        feedbackCount,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createAdminUser(req, res, next) {
  try {
    const { name, email, password } = req.body || {};
    const role = req.body?.role === undefined ? 'user' : validateUserRole(req.body.role);
    validatePassword(password);

    const user = await User.create({
      name: validateUserName(name),
      email: validateEmail(email),
      passwordHash: await bcrypt.hash(password, 10),
      role,
    });

    return sendSuccess(res, 201, 'User created successfully', { user: user.toSafeObject() });
  } catch (err) {
    return next(mapDuplicateEmailError(err));
  }
}

export async function updateAdminUser(req, res, next) {
  try {
    const { userId } = req.params;
    assertValidObjectId(userId, 'userId');

    const body = req.body || {};
    const unsupportedFields = Object.keys(body).filter((field) => !USER_FIELDS.has(field));
    if (unsupportedFields.length) {
      throw new AppError(422, 'Only name, email, password, and role may be updated');
    }

    let persistedUser = await User.findById(userId);
    if (!persistedUser) {
      throw new AppError(404, 'User not found');
    }

    if (
      String(req.user._id) === String(userId) &&
      body.role !== undefined &&
      persistedUser.role === 'admin' &&
      validateUserRole(body.role) === 'user'
    ) {
      throw new AppError(409, 'You cannot remove your own admin role');
    }

    if (body.name !== undefined) persistedUser.name = validateUserName(body.name);
    if (body.email !== undefined) persistedUser.email = validateEmail(body.email);
    if (body.role !== undefined) persistedUser.role = validateUserRole(body.role);
    if (body.password !== undefined) {
      validatePassword(body.password);
      persistedUser.passwordHash = await bcrypt.hash(body.password, 10);
    }
    if (Object.keys(body).length === 0) {
      throw new AppError(422, 'At least one user field must be provided');
    }

    if (body.password !== undefined && await supportsMongoTransactions()) {
      const dbSession = await mongoose.startSession();
      try {
        await dbSession.withTransaction(async () => {
          const transactionUser = await User.findById(userId).session(dbSession);
          if (!transactionUser) throw new AppError(404, 'User not found');
          if (body.name !== undefined) transactionUser.name = validateUserName(body.name);
          if (body.email !== undefined) transactionUser.email = validateEmail(body.email);
          if (body.role !== undefined) transactionUser.role = validateUserRole(body.role);
          transactionUser.passwordHash = persistedUser.passwordHash;
          await transactionUser.save({ session: dbSession });
          await closeUserSessions(transactionUser._id, 'password_change', dbSession);
          persistedUser = transactionUser;
        });
      } finally {
        await dbSession.endSession();
      }
    } else {
      // Standalone MongoDB has no transaction support. Persist the password
      // first so session invalidation can never occur for a failed save.
      persistedUser = await persistedUser.save();
      if (body.password !== undefined) {
        await closeUserSessions(persistedUser._id, 'password_change');
      }
    }
    return sendSuccess(res, 200, 'User updated successfully', { user: persistedUser.toSafeObject() });
  } catch (err) {
    return next(mapDuplicateEmailError(err));
  }
}

export async function deleteAdminUser(req, res, next) {
  try {
    const { userId } = req.params;
    assertValidObjectId(userId, 'userId');
    if (String(req.user._id) === String(userId)) {
      throw new AppError(409, 'You cannot delete the currently authenticated admin');
    }

    if (await supportsMongoTransactions()) {
      const dbSession = await mongoose.startSession();
      try {
        await dbSession.withTransaction(async () => {
          const user = await User.findById(userId).session(dbSession);
          if (!user) throw new AppError(404, 'User not found');
          if (await hasUserReferences(userId, dbSession)) throw rejectReferencedUser();
          await user.deleteOne({ session: dbSession });
        });
      } finally {
        await dbSession.endSession();
      }
    } else {
      throw new AppError(
        409,
        'User deletion requires transaction-capable MongoDB replica-set deployment'
      );
    }
    return sendSuccess(res, 200, 'User deleted successfully', { userId });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminFeedback(req, res, next) {
  try {
    const { page, limit } = getPagination(req.query);
    const filter = {};
    if (req.query.rating !== undefined && req.query.rating !== 'all') {
      const rating = Number(req.query.rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw new AppError(400, 'Rating must be an integer between 1 and 5');
      }
      filter.rating = rating;
    }

    const [feedback, total] = await Promise.all([
      UserFeedback.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('userId', 'name email')
        .lean(),
      UserFeedback.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Feedback retrieved successfully', {
      feedback: feedback.map((item) => ({
        _id: item._id,
        rating: item.rating,
        comment: item.comment,
        createdAt: item.createdAt,
        user: item.userId
          ? { name: item.userId.name, email: item.userId.email }
          : null,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminFeedbackSummary(_req, res, next) {
  try {
    const [summary] = await UserFeedback.aggregate([
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalFeedbackCount: { $sum: 1 },
        },
      },
    ]);

    return sendSuccess(res, 200, 'Feedback summary retrieved successfully', {
      averageRating: summary ? Number(summary.averageRating.toFixed(2)) : 0,
      totalFeedbackCount: summary?.totalFeedbackCount || 0,
    });
  } catch (err) {
    return next(err);
  }
}
