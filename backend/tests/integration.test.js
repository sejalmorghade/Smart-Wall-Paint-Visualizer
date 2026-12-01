import zlib from 'node:zlib';
import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { createApp } from '../app.js';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Color } from '../models/Color.js';
import { Pattern } from '../models/Pattern.js';
import { Project } from '../models/Project.js';
import { SystemConfig } from '../models/SystemConfig.js';
import { UserSession } from '../models/UserSession.js';
import { AUTH_COOKIE_NAME } from '../middleware/authMiddleware.js';
import { ensureDefaultConfigs } from '../services/configService.js';
import { deleteStoredMedia, LOCAL_UPLOADS_ROOT } from '../services/mediaService.js';

function makeValidPngBuffer(width = 120, height = 120) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0;
    for (let x = 0; x < width; x++) {
      const idx = rowStart + 1 + x * 4;
      raw[idx] = 220;
      raw[idx + 1] = 210;
      raw[idx + 2] = 195;
      raw[idx + 3] = 255;
    }
  }

  function crc32(buf) {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      crc ^= buf[i];
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
      }
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
    return Buffer.concat([len, typeBuf, data, crcBuf]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function extractCookieValue(setCookieHeaders, cookieName) {
  for (const header of setCookieHeaders || []) {
    if (header.startsWith(`${cookieName}=`)) {
      return header.split(';')[0].slice(cookieName.length + 1);
    }
  }
  return '';
}

describe('WallPalette End-to-End Integration (MongoDB + Express)', () => {
  const app = createApp();
  const testDbUri = 'mongodb://127.0.0.1:27017/wallpalette_test';
  const createdMediaIds = [];
  let userAgent;
  let userCsrf = '';
  let otherUserAgent;
  let otherCsrf = '';
  let adminAgent;
  let adminCsrf = '';
  let aliceAuthCookie = '';
  let colorA;
  let colorB;
  let projectId;
  let adminId;

  beforeAll(async () => {
    await connectDB(testDbUri);
    await mongoose.connection.db.dropDatabase();
    await ensureDefaultConfigs();

    const adminHash = await bcrypt.hash('AdminPass123', 10);
    const admin = await User.create({
      name: 'Test Admin',
      email: 'admin@test.local',
      passwordHash: adminHash,
      role: 'admin',
    });
    adminId = admin._id.toString();

    colorA = await Color.create({
      name: 'Ocean Breeze Blue',
      hexCode: '#6FA3B8',
      rgb: { r: 111, g: 163, b: 184 },
      brand: 'WallPalette',
      finishes: ['matte', 'satin'],
      categories: ['Blue'],
      isActive: true,
    });

    colorB = await Color.create({
      name: 'Warm Terracotta',
      hexCode: '#C96F4A',
      rgb: { r: 201, g: 111, b: 74 },
      brand: 'WallPalette',
      finishes: ['matte'],
      categories: ['Warm'],
      isActive: true,
    });

    await Pattern.create({
      name: 'Test Stripe',
      description: 'Test pattern',
      category: 'Geometric',
      imageUrl: '/uploads/patterns/test.png',
      dimensions: { width: 32, height: 32 },
      scalingInfo: { scale: 1, repeat: 'repeat' },
      isActive: true,
    });

    userAgent = request.agent(app);
    otherUserAgent = request.agent(app);
    adminAgent = request.agent(app);
  });

  afterAll(async () => {
    for (const id of createdMediaIds) {
      await deleteStoredMedia(id);
    }
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.db.dropDatabase();
      await mongoose.disconnect();
    }
  });

  it('reports database readiness when MongoDB is connected', async () => {
    const res = await request(app).get('/api/health/ready');
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ready');
    expect(res.body.data.database).toBe('connected');
  });

  it('registers normal users only (ignoring admin role attempts) and logs in with CSRF + HttpOnly cookie', async () => {
    const csrfRes = await userAgent.get('/api/auth/csrf');
    userCsrf = csrfRes.body.data.csrfToken;
    expect(userCsrf).toBeTruthy();

    const regRes = await userAgent.post('/api/auth/register').send({
      name: 'Alice Homeowner',
      email: 'alice@test.local',
      password: 'Password123',
      confirmPassword: 'Password123',
      role: 'admin', // Must be ignored
    });
    expect(regRes.status).toBe(201);
    expect(regRes.body.data.user.role).toBe('user');

    const loginRes = await userAgent.post('/api/auth/login').send({
      email: 'alice@test.local',
      password: 'Password123',
    });
    expect(loginRes.status).toBe(200);
    aliceAuthCookie = extractCookieValue(loginRes.headers['set-cookie'], AUTH_COOKIE_NAME);

    const bobCsrfRes = await otherUserAgent.get('/api/auth/csrf');
    otherCsrf = bobCsrfRes.body.data.csrfToken;
    await otherUserAgent.post('/api/auth/register').send({
      name: 'Bob User',
      email: 'bob@test.local',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    await otherUserAgent.post('/api/auth/login').send({
      email: 'bob@test.local',
      password: 'Password123',
    });
  });

  it('rejects the original authentication cookie after logout', async () => {
    const logoutAgent = request.agent(app);
    const csrfRes = await logoutAgent.get('/api/auth/csrf');
    const csrfToken = csrfRes.body.data.csrfToken;

    const regRes = await logoutAgent.post('/api/auth/register').send({
      name: 'Logout Test User',
      email: 'logout-session@test.local',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    expect(regRes.status).toBe(201);

    const loginRes = await logoutAgent.post('/api/auth/login').send({
      email: 'logout-session@test.local',
      password: 'Password123',
    });
    expect(loginRes.status).toBe(200);
    const originalAuthCookie = extractCookieValue(
      loginRes.headers['set-cookie'],
      AUTH_COOKIE_NAME
    );
    expect(originalAuthCookie).toBeTruthy();

    const logoutRes = await logoutAgent
      .post('/api/auth/logout')
      .set('X-CSRF-Token', csrfToken);
    expect(logoutRes.status).toBe(200);

    const protectedRes = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `${AUTH_COOKIE_NAME}=${originalAuthCookie}`);
    expect(protectedRes.status).toBe(401);
  });

  it('rejects old authentication cookies after an admin password change', async () => {
    const adminCsrfRes = await adminAgent.get('/api/auth/csrf');
    adminCsrf = adminCsrfRes.body.data.csrfToken;
    const adminLogin = await adminAgent.post('/api/auth/login').send({
      email: 'admin@test.local',
      password: 'AdminPass123',
    }).set('X-CSRF-Token', adminCsrf);
    expect(adminLogin.status).toBe(200);

    const alice = await User.findOne({ email: 'alice@test.local' });
    const updateRes = await adminAgent
      .put(`/api/admin/users/${alice._id}`)
      .set('X-CSRF-Token', adminCsrf)
      .send({ password: 'UpdatedPassword123' });
    expect(updateRes.status).toBe(200);

    const protectedRes = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `${AUTH_COOKIE_NAME}=${aliceAuthCookie}`);
    expect(protectedRes.status).toBe(401);

    const loginRes = await userAgent.post('/api/auth/login').send({
      email: 'alice@test.local',
      password: 'UpdatedPassword123',
    }).set('X-CSRF-Token', userCsrf);
    expect(loginRes.status).toBe(200);

    const failedUpdate = await adminAgent
      .put(`/api/admin/users/${alice._id}`)
      .set('X-CSRF-Token', adminCsrf)
      .send({ password: 'short' });
    expect(failedUpdate.status).toBe(400);

    const currentSessionRes = await userAgent.get('/api/auth/me');
    expect(currentSessionRes.status).toBe(200);
    const storedAlice = await User.findById(alice._id).select('+passwordHash');
    expect(await bcrypt.compare('UpdatedPassword123', storedAlice.passwordHash)).toBe(true);
    expect(await bcrypt.compare('short', storedAlice.passwordHash)).toBe(false);

    const activeBeforeFailedSave = await UserSession.countDocuments({
      userId: alice._id,
      endedAt: null,
    });
    expect(activeBeforeFailedSave).toBeGreaterThan(0);

    const saveSpy = vi
      .spyOn(User.prototype, 'save')
      .mockRejectedValueOnce(new Error('simulated password save failure'));
    let failedSaveResponse;
    try {
      failedSaveResponse = await adminAgent
        .put(`/api/admin/users/${alice._id}`)
        .set('X-CSRF-Token', adminCsrf)
        .send({ password: 'AnotherPass123' });
    } finally {
      saveSpy.mockRestore();
    }
    expect(failedSaveResponse.status).toBe(500);
    expect(await UserSession.countDocuments({ userId: alice._id, endedAt: null }))
      .toBe(activeBeforeFailedSave);
    const aliceAfterFailedSave = await User.findById(alice._id).select('+passwordHash');
    expect(await bcrypt.compare('AnotherPass123', aliceAfterFailedSave.passwordHash)).toBe(false);
  });

  it('blocks state-changing authenticated requests without CSRF header', async () => {
    const res = await userAgent.post('/api/feedback').send({ rating: 5 });
    expect(res.status).toBe(403);
  });

  it('uploads a valid room image, persists multi-region dual-tone selection, and saves independent design versions', async () => {
    const pngBuf = makeValidPngBuffer(140, 140);

    const uploadRes = await userAgent
      .post('/api/projects')
      .set('X-CSRF-Token', userCsrf)
      .field('projectName', 'Living Room')
      .field('ownershipConfirmed', 'true')
      .field('userId', adminId)
      .attach('image', pngBuf, 'room.png');

    expect(uploadRes.status).toBe(201);
    const project = uploadRes.body.data.project;
    projectId = project._id;
    expect(project.imageWidth).toBe(140);
    expect(project.imageHeight).toBe(140);
    expect(project.ownershipConfirmed).toBe(true);
    expect(project.ownershipConfirmedAt).toBeTruthy();
    const alice = await User.findOne({ email: 'alice@test.local' });
    expect(String(project.userId)).toBe(String(alice._id));
    if (project.originalImagePublicId) createdMediaIds.push(project.originalImagePublicId);

    // Update wall selection with 2 independent regions
    const selRes = await userAgent
      .patch(`/api/projects/${projectId}/selection`)
      .set('X-CSRF-Token', userCsrf)
      .send({
        coordinateVersion: 1,
        regions: [
          {
            regionId: 'region-1',
            type: 'polygon',
            points: [
              { x: 0.1, y: 0.1 },
              { x: 0.4, y: 0.1 },
              { x: 0.4, y: 0.5 },
            ],
            appliedSettings: { colorId: null, patternId: null, opacity: 0.75, finish: null, brightnessLevel: null },
          },
          {
            regionId: 'region-2',
            type: 'brush',
            points: [
              { x: 0.6, y: 0.2 },
              { x: 0.8, y: 0.4 },
            ],
            brushSize: 0.02,
            appliedSettings: { colorId: null, patternId: null, opacity: 0.8, finish: null, brightnessLevel: null },
          },
        ],
      });

    expect(selRes.status).toBe(200);
    expect(selRes.body.data.wallSelection.regions).toHaveLength(2);

    // Apply different colours to each region (dual-tone)
    const r1Res = await userAgent
      .patch(`/api/projects/${projectId}/regions/region-1/settings`)
      .set('X-CSRF-Token', userCsrf)
      .send({
        colorId: colorA._id.toString(),
        patternId: null,
        opacity: 0.7,
        finish: 'matte',
      });
    expect(r1Res.status).toBe(200);

    const r2Res = await userAgent
      .patch(`/api/projects/${projectId}/regions/region-2/settings`)
      .set('X-CSRF-Token', userCsrf)
      .send({
        colorId: colorB._id.toString(),
        patternId: null,
        opacity: 0.9,
        finish: 'matte',
      });
    expect(r2Res.status).toBe(200);

    // Save design version 1
    const updatedProject = (await Project.findById(projectId).lean());
    const saveRes = await userAgent
      .post(`/api/projects/${projectId}/designs`)
      .set('X-CSRF-Token', userCsrf)
      .field('designName', 'Dual Tone v1')
      .field('wallSelection', JSON.stringify(updatedProject.wallSelection))
      .attach('image', pngBuf, 'final.png');

    expect(saveRes.status).toBe(201);
    const saved = saveRes.body.data.savedDesign;
    expect(saved.designName).toBe('Dual Tone v1');
    if (saved.finalImagePublicId) createdMediaIds.push(saved.finalImagePublicId);

    // Verify ownership isolation: Bob cannot read Alice's project
    const forbiddenRes = await otherUserAgent.get(`/api/projects/${projectId}`);
    expect(forbiddenRes.status).toBe(403);
    const forbiddenUpdate = await otherUserAgent
      .patch(`/api/projects/${projectId}/selection`)
      .set('X-CSRF-Token', otherCsrf)
      .send({ coordinateVersion: 1, regions: [] });
    expect(forbiddenUpdate.status).toBe(403);

    // Submit user feedback
    const fbRes = await userAgent
      .post('/api/feedback')
      .set('X-CSRF-Token', userCsrf)
      .send({ rating: 5, comment: 'Smooth visualization!' });
    expect(fbRes.status).toBe(201);
  });

  it('requires an explicit image ownership declaration before project creation', async () => {
    const pngBuf = makeValidPngBuffer(120, 120);
    for (const declaration of [undefined, 'false']) {
      let upload = userAgent
        .post('/api/projects')
        .set('X-CSRF-Token', userCsrf)
        .field('projectName', 'Undeclared image');
      if (declaration !== undefined) upload = upload.field('ownershipConfirmed', declaration);
      const res = await upload.attach('image', pngBuf, 'room.png');
      expect(res.status).toBe(422);
    }
    expect(await Project.countDocuments({ projectName: 'Undeclared image' })).toBe(0);
  });

  it('preserves legacy project access but requires confirmation before saving a new design', async () => {
    const project = await Project.findById(projectId);
    project.ownershipConfirmed = false;
    project.ownershipConfirmedAt = null;
    await project.save();

    const pngBuf = makeValidPngBuffer(120, 120);
    const unconfirmedModification = await userAgent
      .patch(`/api/projects/${projectId}/selection`)
      .set('X-CSRF-Token', userCsrf)
      .send({ coordinateVersion: 1, regions: project.wallSelection.regions });
    expect(unconfirmedModification.status).toBe(422);

    const rejected = await userAgent
      .post(`/api/projects/${projectId}/designs`)
      .set('X-CSRF-Token', userCsrf)
      .field('designName', 'Legacy without declaration')
      .field('wallSelection', JSON.stringify(project.wallSelection))
      .attach('image', pngBuf, 'legacy.png');
    expect(rejected.status).toBe(422);

    const accepted = await userAgent
      .post(`/api/projects/${projectId}/designs`)
      .set('X-CSRF-Token', userCsrf)
      .field('designName', 'Legacy with declaration')
      .field('ownershipConfirmed', 'true')
      .field('wallSelection', JSON.stringify(project.wallSelection))
      .attach('image', pngBuf, 'legacy-confirmed.png');
    expect(accepted.status).toBe(201);
    const confirmed = await Project.findById(projectId).lean();
    expect(confirmed.ownershipConfirmed).toBe(true);
    expect(confirmed.ownershipConfirmedAt).toBeTruthy();
    expect(confirmed.savedDesigns).toHaveLength(2);

    const readable = await userAgent.get(`/api/projects/${projectId}`);
    expect(readable.status).toBe(200);
    expect(readable.body.data.project.savedDesigns).toHaveLength(2);
  });

  it('rejects invalid feedback ratings without persisting feedback', async () => {
    const res = await userAgent
      .post('/api/feedback')
      .set('X-CSRF-Token', userCsrf)
      .send({ rating: 6, comment: 'Invalid rating' });
    expect(res.status).toBe(422);
    expect(await mongoose.connection.collection('userfeedback').countDocuments()).toBe(1);
  });

  it('protects local room and design media by project ownership', async () => {
    const project = await Project.findById(projectId).lean();
    expect(project, 'The test project must exist').not.toBeNull();
    expect(
      project.originalImagePublicId,
      'The new room image must use the local media provider'
    ).toMatch(/^local:/);

    const roomFilename = path.basename(project.originalImagePublicId);
    const savedDesign = project.savedDesigns.find(
      (design) => design.finalImagePublicId?.startsWith('local:')
    );
    expect(
      savedDesign,
      'The test project must have a saved design using the local media provider'
    ).toBeTruthy();
    const designFilename = path.basename(savedDesign.finalImagePublicId);
    const crossRoomPath = path.join(LOCAL_UPLOADS_ROOT, 'rooms', designFilename);
    const crossDesignPath = path.join(LOCAL_UPLOADS_ROOT, 'designs', roomFilename);
    const createdCrossFiles = [];

    try {
      await fs.copyFile(
        path.join(LOCAL_UPLOADS_ROOT, 'designs', designFilename),
        crossRoomPath
      );
      createdCrossFiles.push(crossRoomPath);
      await fs.copyFile(
        path.join(LOCAL_UPLOADS_ROOT, 'rooms', roomFilename),
        crossDesignPath
      );
      createdCrossFiles.push(crossDesignPath);

      const unauthenticatedRoom = await request(app).get(project.originalImageUrl);
      expect(unauthenticatedRoom.status).toBe(401);

      const unauthenticatedDesign = await request(app).get(savedDesign.finalImageUrl);
      expect(unauthenticatedDesign.status).toBe(401);

      const otherRoom = await otherUserAgent.get(project.originalImageUrl);
      expect(otherRoom.status).toBe(403);

      const otherDesign = await otherUserAgent.get(savedDesign.finalImageUrl);
      expect(otherDesign.status).toBe(403);

      const ownerRoom = await userAgent.get(project.originalImageUrl);
      expect(ownerRoom.status).toBe(200);
      expect(ownerRoom.headers['cache-control']).toBe('private, no-store');

      const ownerDesign = await userAgent.get(savedDesign.finalImageUrl);
      expect(ownerDesign.status).toBe(200);
      expect(ownerDesign.headers['cache-control']).toBe('private, no-store');

      const roomFromDesignReference = await userAgent.get(`/uploads/rooms/${designFilename}`);
      expect(roomFromDesignReference.status).toBe(404);

      const designFromRoomReference = await userAgent.get(`/uploads/designs/${roomFilename}`);
      expect(designFromRoomReference.status).toBe(404);

      const adminCsrfRes = await adminAgent.get('/api/auth/csrf');
      const adminLogin = await adminAgent
        .post('/api/auth/login')
        .set('X-CSRF-Token', adminCsrfRes.body.data.csrfToken)
        .send({ email: 'admin@test.local', password: 'AdminPass123' });
      expect(adminLogin.status).toBe(200);

      const adminRoom = await adminAgent.get(project.originalImageUrl);
      expect(adminRoom.status).toBe(200);
      const adminDesign = await adminAgent.get(savedDesign.finalImageUrl);
      expect(adminDesign.status).toBe(200);
    } finally {
      for (const filePath of createdCrossFiles) {
        await fs.rm(filePath, { force: true });
      }
    }
  });

  it('enforces admin role, returns KPIs, and deactivates referenced colours safely', async () => {
    const userAdminDeny = await userAgent.get('/api/admin/dashboard');
    expect(userAdminDeny.status).toBe(403);
    const userManagementDeny = await otherUserAgent.get('/api/admin/users');
    expect(userManagementDeny.status).toBe(403);
    const feedbackManagementDeny = await otherUserAgent.get('/api/admin/feedback');
    expect(feedbackManagementDeny.status).toBe(403);

    const adminCsrfRes = await adminAgent.get('/api/auth/csrf');
    adminCsrf = adminCsrfRes.body.data.csrfToken;

    const adminLogin = await adminAgent.post('/api/auth/login').send({
      email: 'admin@test.local',
      password: 'AdminPass123',
    }).set('X-CSRF-Token', adminCsrf);
    expect(adminLogin.status).toBe(200);
    const project = await Project.findById(projectId).lean();
    if (project.originalImagePublicId?.startsWith('local:')) {
      const adminMedia = await adminAgent.get(project.originalImageUrl);
      expect(adminMedia.status).toBe(200);
    }

    // User logs out so at least 1 completed session exists
    const logoutRes = await userAgent.post('/api/auth/logout').set('X-CSRF-Token', userCsrf);
    expect(logoutRes.status).toBe(200);

    const completedSessions = await UserSession.find({
      endedAt: { $ne: null },
      durationSeconds: { $ne: null },
    }).select('durationSeconds').lean();
    const expectedAverageDuration = Math.round(
      completedSessions.reduce((total, session) => total + session.durationSeconds, 0) /
        completedSessions.length
    );
    const dashRes = await adminAgent.get('/api/admin/dashboard');
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.totalRoomImagesUploaded).toBe(1);
    expect(dashRes.body.data.totalDesignsSaved).toBe(2);
    expect(dashRes.body.data.averageSessionDurationSeconds).toBe(expectedAverageDuration);
    expect(dashRes.body.data.averageSatisfactionRating).toBe(5);
    expect(dashRes.body.data.totalFeedbackSubmissions).toBe(1);

    // Deleting a referenced colour must deactivate instead of permanently deleting
    const delColorRes = await adminAgent
      .delete(`/api/colors/${colorA._id}`)
      .set('X-CSRF-Token', adminCsrf);
    expect(delColorRes.status).toBe(200);
    expect(delColorRes.body.data.action).toBe('deactivated');

    // System configuration update
    const configs = await SystemConfig.find({}).lean();
    const maxUploadCfg = configs.find((c) => c.key === 'maxUploadSizeMB');
    const cfgPatchRes = await adminAgent
      .patch(`/api/admin/configurations/${maxUploadCfg._id}`)
      .set('X-CSRF-Token', adminCsrf)
      .send({ value: 12 });
    expect(cfgPatchRes.status).toBe(200);
    expect(cfgPatchRes.body.data.configuration.value).toBe(12);
  });

  it('manages users safely through admin APIs', async () => {
    const listRes = await adminAgent.get('/api/admin/users?search=alice&role=user');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.users).toHaveLength(1);
    expect(listRes.body.data.users[0].email).toBe('alice@test.local');
    expect(listRes.body.data.users[0].savedDesignCount).toBe(2);
    expect(listRes.body.data.users[0]).not.toHaveProperty('passwordHash');
    const aliceId = listRes.body.data.users[0]._id;

    const detailRes = await adminAgent.get(`/api/admin/users/${aliceId}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.user.projectCount).toBe(1);
    expect(detailRes.body.data.user.savedDesignCount).toBe(2);
    expect(detailRes.body.data.user).not.toHaveProperty('passwordHash');

    const invalidIdRes = await adminAgent.get('/api/admin/users/not-an-object-id');
    expect(invalidIdRes.status).toBe(400);

    const createRes = await adminAgent
      .post('/api/admin/users')
      .set('X-CSRF-Token', adminCsrf)
      .send({
        name: 'Managed User',
        email: 'managed@test.local',
        password: 'ManagedPass123',
        role: 'user',
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data.user).not.toHaveProperty('passwordHash');
    const managedId = createRes.body.data.user._id;

    const duplicateRes = await adminAgent
      .post('/api/admin/users')
      .set('X-CSRF-Token', adminCsrf)
      .send({
        name: 'Duplicate User',
        email: 'alice@test.local',
        password: 'ManagedPass123',
      });
    expect(duplicateRes.status).toBe(409);

    const updateRes = await adminAgent
      .put(`/api/admin/users/${managedId}`)
      .set('X-CSRF-Token', adminCsrf)
      .send({ name: 'Updated Managed User', password: 'UpdatedPass123', role: 'admin' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.user.name).toBe('Updated Managed User');
    expect(updateRes.body.data.user.role).toBe('admin');
    expect(updateRes.body.data.user).not.toHaveProperty('passwordHash');

    const changeBackRes = await adminAgent
      .put(`/api/admin/users/${managedId}`)
      .set('X-CSRF-Token', adminCsrf)
      .send({ role: 'user' });
    expect(changeBackRes.status).toBe(200);
    expect(changeBackRes.body.data.user.role).toBe('user');

    const selfDemoteRes = await adminAgent
      .put(`/api/admin/users/${adminId}`)
      .set('X-CSRF-Token', adminCsrf)
      .send({ role: 'user' });
    expect(selfDemoteRes.status).toBe(409);
    expect((await User.findById(adminId)).role).toBe('admin');

    const configWithUpdater = await SystemConfig.findOne({});
    const previousUpdater = configWithUpdater.updatedBy;
    configWithUpdater.updatedBy = managedId;
    await configWithUpdater.save();
    const configurationHistoryDelete = await adminAgent
      .delete(`/api/admin/users/${managedId}`)
      .set('X-CSRF-Token', adminCsrf);
    expect(configurationHistoryDelete.status).toBe(409);
    configWithUpdater.updatedBy = previousUpdater;
    await configWithUpdater.save();

    const currentAdminDelete = await adminAgent
      .delete(`/api/admin/users/${adminId}`)
      .set('X-CSRF-Token', adminCsrf);
    expect(currentAdminDelete.status).toBe(409);

    const relatedUserDelete = await adminAgent
      .delete(`/api/admin/users/${aliceId}`)
      .set('X-CSRF-Token', adminCsrf);
    expect(relatedUserDelete.status).toBe(409);
    expect(await User.findById(aliceId)).toBeTruthy();

    const emptyUserDelete = await adminAgent
      .delete(`/api/admin/users/${managedId}`)
      .set('X-CSRF-Token', adminCsrf);
    expect(emptyUserDelete.status).toBe(409);
    expect(emptyUserDelete.body.message).toContain('transaction-capable MongoDB');
    expect(await User.findById(managedId)).toBeTruthy();
  });

  it('provides admin feedback list and summary based on stored submissions', async () => {
    const summaryRes = await adminAgent.get('/api/admin/feedback/summary');
    expect(summaryRes.status).toBe(200);
    expect(summaryRes.body.data).toEqual({ averageRating: 5, totalFeedbackCount: 1 });

    const listRes = await adminAgent.get('/api/admin/feedback?rating=5');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.feedback).toHaveLength(1);
    expect(listRes.body.data.feedback[0].user.email).toBe('alice@test.local');

    const invalidFilter = await adminAgent.get('/api/admin/feedback?rating=8');
    expect(invalidFilter.status).toBe(400);
  });
});
