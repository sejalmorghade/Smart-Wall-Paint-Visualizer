import crypto from 'node:crypto';
import { UserSession } from '../models/UserSession.js';
import { getConfigMap } from './configService.js';

export async function startSession(userId) {
  const sessionIdentifier = crypto.randomUUID();
  const now = new Date();
  await UserSession.create({
    userId,
    sessionIdentifier,
    startedAt: now,
    lastActivityAt: now,
    endedAt: null,
    durationSeconds: null,
    endReason: null,
  });
  return sessionIdentifier;
}

export async function touchSession(sessionIdentifier, userId) {
  if (!sessionIdentifier || !userId) return false;
  const session = await UserSession.findOne({ sessionIdentifier, userId, endedAt: null });
  if (!session) return false;

  const configs = await getConfigMap();
  const timeoutMs = (Number(configs.sessionInactivityMinutes) || 30) * 60 * 1000;
  const now = new Date();

  if (now.getTime() - session.lastActivityAt.getTime() >= timeoutMs) {
    const endedAt = new Date(session.lastActivityAt.getTime() + timeoutMs);
    const durationSeconds = Math.max(
      0,
      Math.round((endedAt.getTime() - session.startedAt.getTime()) / 1000)
    );
    session.endedAt = endedAt;
    session.durationSeconds = durationSeconds;
    session.endReason = 'inactivity_timeout';
    await session.save();
    return false;
  }

  session.lastActivityAt = now;
  await session.save();
  return true;
}

export async function closeSession(sessionIdentifier, reason = 'logout') {
  if (!sessionIdentifier) return;
  const session = await UserSession.findOne({ sessionIdentifier, endedAt: null });
  if (!session) return;

  const now = new Date();
  session.endedAt = now;
  session.lastActivityAt = now;
  session.durationSeconds = Math.max(
    0,
    Math.round((now.getTime() - session.startedAt.getTime()) / 1000)
  );
  session.endReason = reason;
  await session.save();
}

export async function closeUserSessions(userId, reason = 'password_change', dbSession) {
  if (!userId) return;
  const query = UserSession.find({ userId, endedAt: null });
  if (dbSession) query.session(dbSession);
  const sessions = await query;
  for (const session of sessions) {
    const now = new Date();
    session.endedAt = now;
    session.lastActivityAt = now;
    session.durationSeconds = Math.max(
      0,
      Math.round((now.getTime() - session.startedAt.getTime()) / 1000)
    );
    session.endReason = reason;
    if (dbSession) {
      await session.save({ session: dbSession });
    } else {
      await session.save();
    }
  }
}

export async function closeExpiredSessions() {
  const configs = await getConfigMap();
  const timeoutMs = (Number(configs.sessionInactivityMinutes) || 30) * 60 * 1000;
  const cutoff = new Date(Date.now() - timeoutMs);

  const expired = await UserSession.find({
    endedAt: null,
    lastActivityAt: { $lt: cutoff },
  });

  for (const session of expired) {
    const endedAt = new Date(session.lastActivityAt.getTime() + timeoutMs);
    session.endedAt = endedAt;
    session.durationSeconds = Math.max(
      0,
      Math.round((endedAt.getTime() - session.startedAt.getTime()) / 1000)
    );
    session.endReason = 'inactivity_timeout';
    await session.save();
  }
}
