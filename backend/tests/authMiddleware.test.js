import { beforeEach, describe, expect, it, vi } from 'vitest';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const mocks = vi.hoisted(() => ({
  findById: vi.fn(),
  touchSession: vi.fn(),
}));

vi.mock('../models/User.js', () => ({
  User: { findById: mocks.findById },
}));

vi.mock('../services/sessionService.js', () => ({
  touchSession: mocks.touchSession,
}));

import { AUTH_COOKIE_NAME, authenticate } from '../middleware/authMiddleware.js';

describe('authenticate session validation', () => {
  const user = { _id: 'user-123' };
  let req;
  let res;
  let next;

  function makeToken(payload) {
    return jwt.sign(payload, env.jwtSecret);
  }

  beforeEach(() => {
    mocks.findById.mockReset().mockResolvedValue(user);
    mocks.touchSession.mockReset().mockResolvedValue(true);
    req = { cookies: {} };
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    next = vi.fn();
  });

  it('accepts a valid session and sets authenticated request state', async () => {
    const token = makeToken({ sub: user._id, sid: 'session-123' });
    req.cookies[AUTH_COOKIE_NAME] = token;

    await authenticate(req, res, next);

    expect(mocks.touchSession).toHaveBeenCalledWith('session-123', user._id);
    expect(req.user).toBe(user);
    expect(req.sessionIdentifier).toBe('session-123');
    expect(next).toHaveBeenCalledOnce();
    expect(res.status).not.toHaveBeenCalled();
  });

  it('rejects a JWT without a session identifier', async () => {
    req.cookies[AUTH_COOKIE_NAME] = makeToken({ sub: user._id });

    await authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(mocks.touchSession).not.toHaveBeenCalled();
    expect(req.user).toBeUndefined();
    expect(req.sessionIdentifier).toBeUndefined();
    expect(next).not.toHaveBeenCalled();
  });

  it('rejects a session that fails active-session validation', async () => {
    mocks.touchSession.mockResolvedValue(false);
    req.cookies[AUTH_COOKIE_NAME] = makeToken({ sub: user._id, sid: 'session-123' });

    await authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(req.user).toBeUndefined();
    expect(req.sessionIdentifier).toBeUndefined();
    expect(next).not.toHaveBeenCalled();
  });

  it('rejects authentication when session validation fails', async () => {
    mocks.touchSession.mockRejectedValue(new Error('Session store unavailable'));
    req.cookies[AUTH_COOKIE_NAME] = makeToken({ sub: user._id, sid: 'session-123' });

    await authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});
