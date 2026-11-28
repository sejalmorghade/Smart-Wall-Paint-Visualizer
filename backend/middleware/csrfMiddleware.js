import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { sendError } from '../utils/apiResponse.js';

export const CSRF_COOKIE_NAME = 'wallpalette_csrf';
const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function getCsrfCookieOptions() {
  return {
    httpOnly: false, // Readable by frontend JS to echo in X-CSRF-Token header (double-submit pattern)
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
  };
}

export function getAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

export function ensureCsrfCookie(req, res, next) {
  if (req.csrfTokenValue) {
    return next();
  }
  if (!req.cookies?.[CSRF_COOKIE_NAME]) {
    const token = crypto.randomBytes(24).toString('hex');
    res.cookie(CSRF_COOKIE_NAME, token, getCsrfCookieOptions());
    req.csrfTokenValue = token;
  } else {
    req.csrfTokenValue = req.cookies[CSRF_COOKIE_NAME];
  }
  return next();
}

export function verifyCsrf(req, res, next) {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  // Validate Origin when provided by browsers
  const origin = req.get('origin');
  if (origin && origin !== env.frontendUrl) {
    return sendError(res, 403, 'Invalid request origin');
  }

  // Login and register are public entry points; verify double-submit CSRF token for authenticated cookie requests
  const hasAuthCookie = Boolean(req.cookies?.wallpalette_token);
  if (!hasAuthCookie && (req.path === '/auth/login' || req.path === '/auth/register')) {
    return next();
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.get('x-csrf-token');

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return sendError(res, 403, 'CSRF token missing or invalid');
  }

  return next();
}
