import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AUTH_COOKIE_NAME } from '../middleware/authMiddleware.js';
import { getAuthCookieOptions } from '../middleware/csrfMiddleware.js';
import { startSession, closeSession } from '../services/sessionService.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { validateEmail, validatePassword } from '../validators/requestValidators.js';

export function getCsrfToken(req, res) {
  return sendSuccess(res, 200, 'CSRF token ready', {
    csrfToken: req.csrfTokenValue,
  });
}

export async function register(req, res, next) {
  try {
    const { name, email, password, confirmPassword } = req.body || {};

    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
      throw new AppError(400, 'Full name must be between 2 and 80 characters');
    }

    const normalizedEmail = validateEmail(email);
    validatePassword(password);

    if (confirmPassword !== undefined && password !== confirmPassword) {
      throw new AppError(400, 'Passwords do not match');
    }

    const existing = await User.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      throw new AppError(409, 'An account with this email address already exists');
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Public registration always assigns the normal 'user' role regardless of payload
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'user',
    });

    return sendSuccess(res, 201, 'Account registered successfully', {
      user: user.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail = validateEmail(email);

    if (typeof password !== 'string' || !password) {
      throw new AppError(400, 'Password is required');
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user) {
      throw new AppError(401, 'Invalid email or password');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new AppError(401, 'Invalid email or password');
    }

    const sessionIdentifier = await startSession(user._id);
    const token = jwt.sign(
      { sub: user._id.toString(), role: user.role, sid: sessionIdentifier },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );

    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

    return sendSuccess(res, 200, 'Login successful', {
      user: user.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getCurrentUser(req, res) {
  return sendSuccess(res, 200, 'Current user retrieved', {
    user: req.user.toSafeObject(),
  });
}

export async function logout(req, res, next) {
  try {
    if (req.sessionIdentifier) {
      await closeSession(req.sessionIdentifier, 'logout');
    }

    const clearOpts = {
      httpOnly: true,
      secure: env.isProduction,
      sameSite: env.isProduction ? 'none' : 'lax',
      path: '/',
    };
    res.clearCookie(AUTH_COOKIE_NAME, clearOpts);

    return sendSuccess(res, 200, 'Logged out successfully', {});
  } catch (err) {
    return next(err);
  }
}
