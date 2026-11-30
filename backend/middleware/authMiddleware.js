import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { touchSession } from '../services/sessionService.js';
import { sendError } from '../utils/apiResponse.js';

export const AUTH_COOKIE_NAME = 'wallpalette_token';

export async function authenticate(req, res, next) {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) {
      return sendError(res, 401, 'Authentication required');
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.sub);
    if (!user) {
      return sendError(res, 401, 'Invalid authentication session');
    }

    if (!decoded.sid || !(await touchSession(decoded.sid, user._id))) {
      return sendError(res, 401, 'Invalid authentication session');
    }

    req.user = user;
    req.sessionIdentifier = decoded.sid;

    return next();
  } catch (err) {
    return sendError(res, 401, 'Session expired or invalid. Please log in again.');
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, 'Authentication required');
    }
    if (!allowedRoles.includes(req.user.role)) {
      return sendError(res, 403, 'You do not have permission to perform this action');
    }
    return next();
  };
}
