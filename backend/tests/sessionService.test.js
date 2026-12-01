import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  findOne: vi.fn(),
  find: vi.fn(),
  getConfigMap: vi.fn(),
}));

vi.mock('../models/UserSession.js', () => ({
  UserSession: { findOne: mocks.findOne, find: mocks.find },
}));

vi.mock('../services/configService.js', () => ({
  getConfigMap: mocks.getConfigMap,
}));

import { closeSession, closeUserSessions, touchSession } from '../services/sessionService.js';

describe('touchSession', () => {
  const sessionIdentifier = 'session-123';
  const userId = 'user-123';

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T12:00:00.000Z'));
    mocks.findOne.mockReset();
    mocks.find.mockReset();
    mocks.getConfigMap.mockReset().mockResolvedValue({ sessionInactivityMinutes: 30 });
  });

  it('updates activity for an active session owned by the user', async () => {
    const session = {
      lastActivityAt: new Date('2026-01-01T11:59:00.000Z'),
      save: vi.fn().mockResolvedValue(undefined),
    };
    mocks.findOne.mockResolvedValue(session);

    await expect(touchSession(sessionIdentifier, userId)).resolves.toBe(true);

    expect(mocks.findOne).toHaveBeenCalledWith({
      sessionIdentifier,
      userId,
      endedAt: null,
    });
    expect(session.lastActivityAt).toEqual(new Date('2026-01-01T12:00:00.000Z'));
    expect(session.save).toHaveBeenCalledOnce();
  });

  it('rejects missing identifiers without looking up a session', async () => {
    await expect(touchSession(sessionIdentifier, null)).resolves.toBe(false);
    expect(mocks.findOne).not.toHaveBeenCalled();
  });

  it.each([
    ['missing', null],
    ['logged-out', null],
    ['owned by another user', null],
  ])('rejects a %s session', async (_description, session) => {
    mocks.findOne.mockResolvedValue(session);

    await expect(touchSession(sessionIdentifier, userId)).resolves.toBe(false);
    expect(mocks.findOne).toHaveBeenCalledWith({
      sessionIdentifier,
      userId,
      endedAt: null,
    });
  });

  it('closes an expired session and rejects it', async () => {
    const session = {
      startedAt: new Date('2026-01-01T10:00:00.000Z'),
      lastActivityAt: new Date('2026-01-01T11:00:00.000Z'),
      endedAt: null,
      durationSeconds: null,
      endReason: null,
      save: vi.fn().mockResolvedValue(undefined),
    };
    mocks.findOne.mockResolvedValue(session);

    await expect(touchSession(sessionIdentifier, userId)).resolves.toBe(false);

    expect(session.endedAt).toEqual(new Date('2026-01-01T11:30:00.000Z'));
    expect(session.durationSeconds).toBe(5400);
    expect(session.endReason).toBe('inactivity_timeout');
    expect(session.save).toHaveBeenCalledOnce();
  });

  it('records elapsed duration and logout reason when closing a session', async () => {
    const session = {
      startedAt: new Date('2026-01-01T11:30:00.000Z'),
      lastActivityAt: new Date('2026-01-01T11:59:00.000Z'),
      endedAt: null,
      durationSeconds: null,
      endReason: null,
      save: vi.fn().mockResolvedValue(undefined),
    };
    mocks.findOne.mockResolvedValue(session);

    await closeSession(sessionIdentifier, 'logout');

    expect(session.endedAt).toEqual(new Date('2026-01-01T12:00:00.000Z'));
    expect(session.lastActivityAt).toEqual(new Date('2026-01-01T12:00:00.000Z'));
    expect(session.durationSeconds).toBe(1800);
    expect(session.endReason).toBe('logout');
    expect(session.save).toHaveBeenCalledOnce();
  });

  it('closes only the target user sessions for a password change', async () => {
    const session = {
      startedAt: new Date('2026-01-01T11:30:00.000Z'),
      lastActivityAt: new Date('2026-01-01T11:59:00.000Z'),
      endedAt: null,
      durationSeconds: null,
      endReason: null,
      save: vi.fn().mockResolvedValue(undefined),
    };
    mocks.find.mockResolvedValue([session]);

    await closeUserSessions(userId, 'password_change');

    expect(mocks.find).toHaveBeenCalledWith({ userId, endedAt: null });
    expect(session.endedAt).toEqual(new Date('2026-01-01T12:00:00.000Z'));
    expect(session.endReason).toBe('password_change');
    expect(session.save).toHaveBeenCalledOnce();
  });
});
