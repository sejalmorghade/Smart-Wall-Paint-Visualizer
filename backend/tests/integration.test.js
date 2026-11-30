import zlib from 'node:zlib';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createApp } from '../app.js';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Color } from '../models/Color.js';
import { Pattern } from '../models/Pattern.js';
import { Project } from '../models/Project.js';
import { SystemConfig } from '../models/SystemConfig.js';
import { AUTH_COOKIE_NAME } from '../middleware/authMiddleware.js';
import { ensureDefaultConfigs } from '../services/configService.js';
import { deleteStoredMedia } from '../services/mediaService.js';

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
  let colorA;
  let colorB;
  let projectId;

  beforeAll(async () => {
    await connectDB(testDbUri);
    await mongoose.connection.db.dropDatabase();
    await ensureDefaultConfigs();

    const adminHash = await bcrypt.hash('AdminPass123', 10);
    await User.create({
      name: 'Test Admin',
      email: 'admin@test.local',
      passwordHash: adminHash,
      role: 'admin',
    });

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
      .attach('image', pngBuf, 'room.png');

    expect(uploadRes.status).toBe(201);
    const project = uploadRes.body.data.project;
    projectId = project._id;
    expect(project.imageWidth).toBe(140);
    expect(project.imageHeight).toBe(140);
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

    // Submit user feedback
    const fbRes = await userAgent
      .post('/api/feedback')
      .set('X-CSRF-Token', userCsrf)
      .send({ rating: 5, comment: 'Smooth visualization!' });
    expect(fbRes.status).toBe(201);
  });

  it('enforces admin role, returns KPIs, and deactivates referenced colours safely', async () => {
    const userAdminDeny = await userAgent.get('/api/admin/dashboard');
    expect(userAdminDeny.status).toBe(403);

    const adminCsrfRes = await adminAgent.get('/api/auth/csrf');
    adminCsrf = adminCsrfRes.body.data.csrfToken;

    const adminLogin = await adminAgent.post('/api/auth/login').send({
      email: 'admin@test.local',
      password: 'AdminPass123',
    });
    expect(adminLogin.status).toBe(200);

    // User logs out so at least 1 completed session exists
    const logoutRes = await userAgent.post('/api/auth/logout').set('X-CSRF-Token', userCsrf);
    expect(logoutRes.status).toBe(200);

    const dashRes = await adminAgent.get('/api/admin/dashboard');
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.totalRoomImagesUploaded).toBe(1);
    expect(dashRes.body.data.totalDesignsSaved).toBe(1);
    expect(dashRes.body.data.averageSatisfactionRating).toBe(5);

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
});
