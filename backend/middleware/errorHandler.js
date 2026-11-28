import { env } from '../config/env.js';
import { AppError, sendError } from '../utils/apiResponse.js';

export function notFoundHandler(req, res) {
  return sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.errors);
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors || {}).map((e) => e.message);
    return sendError(res, 422, 'Validation failed', errors);
  }

  if (err.name === 'CastError') {
    return sendError(res, 400, 'Invalid identifier format');
  }

  if (err.code === 11000) {
    return sendError(res, 409, 'A record with that unique value already exists');
  }

  if (!env.isProduction) {
    console.error('[error]', err);
  }

  return sendError(res, 500, 'An unexpected internal error occurred');
}
