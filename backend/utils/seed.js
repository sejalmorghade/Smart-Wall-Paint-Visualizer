import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Color } from '../models/Color.js';
import { Pattern } from '../models/Pattern.js';
import { ensureDefaultConfigs } from '../services/configService.js';
import { uploadImageBuffer } from '../services/mediaService.js';
import { hexToRgb } from '../validators/requestValidators.js';
import { pathToFileURL } from 'node:url';

const STARTER_COLORS = [
  { name: 'Ocean Breeze Blue', hexCode: '#6FA3B8', brand: 'WallPalette Studio', finishes: ['matte', 'eggshell', 'satin'], categories: ['Blue', 'Cool'] },
  { name: 'Warm Terracotta', hexCode: '#C96F4A', brand: 'WallPalette Studio', finishes: ['matte', 'satin'], categories: ['Warm', 'Earth'] },
  { name: 'Sage Mist', hexCode: '#78866B', brand: 'WallPalette Studio', finishes: ['matte', 'eggshell'], categories: ['Green', 'Neutral'] },
  { name: 'Alabaster Cream', hexCode: '#F2ECE1', brand: 'WallPalette Studio', finishes: ['matte', 'eggshell', 'semi-gloss'], categories: ['Neutral', 'White'] },
  { name: 'Soft Sand', hexCode: '#DFD2BE', brand: 'WallPalette Studio', finishes: ['matte', 'eggshell'], categories: ['Neutral', 'Warm'] },
  { name: 'Slate Charcoal', hexCode: '#3E4340', brand: 'WallPalette Studio', finishes: ['matte', 'satin', 'gloss'], categories: ['Dark', 'Neutral'] },
  { name: 'Dusty Rose', hexCode: '#C48A84', brand: 'WallPalette Studio', finishes: ['matte', 'eggshell'], categories: ['Warm', 'Pastel'] },
  { name: 'Sunlit Ochre', hexCode: '#D4A253', brand: 'WallPalette Studio', finishes: ['matte', 'satin'], categories: ['Warm', 'Yellow'] },
];

/**
 * Generates a small valid PNG buffer (32x32) purely in Node using zlib
 * so starter patterns work out-of-the-box without external assets.
 */
async function createTilePngBuffer(bgRgb, accentRgb, mode = 'stripes') {
  const zlib = await import('node:zlib');
  const width = 32;
  const height = 32;
  const raw = Buffer.alloc((width * 4 + 1) * height);

  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0; // filter type 0
    for (let x = 0; x < width; x++) {
      const idx = rowStart + 1 + x * 4;
      let useAccent = false;
      if (mode === 'stripes') {
        useAccent = x % 8 < 3;
      } else if (mode === 'grid') {
        useAccent = x % 16 < 2 || y % 16 < 2;
      } else {
        // diamond / floral dot motif
        const dx = Math.abs((x % 16) - 8);
        const dy = Math.abs((y % 16) - 8);
        useAccent = dx + dy <= 4;
      }
      const c = useAccent ? accentRgb : bgRgb;
      raw[idx] = c[0];
      raw[idx + 1] = c[1];
      raw[idx + 2] = c[2];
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
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

export async function seed(environment = process.env) {
  const adminEmail = environment.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = environment.SEED_ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword?.trim()) {
    throw new Error('SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD are required to run the seed script.');
  }

  const adminName = environment.SEED_ADMIN_NAME || 'WallPalette Admin';

  await connectDB();
  await ensureDefaultConfigs();

  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await User.create({
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: 'admin',
    });
    console.log(`[seed] Provisioned admin account: ${adminEmail}`);
  } else {
    console.log(`[seed] Admin account already exists: ${adminEmail}`);
  }

  const existingColorsCount = await Color.countDocuments();
  if (existingColorsCount === 0) {
    for (const c of STARTER_COLORS) {
      const parsed = hexToRgb(c.hexCode);
      await Color.create({
        name: c.name,
        hexCode: parsed.hexCode,
        rgb: parsed.rgb,
        brand: c.brand,
        finishes: c.finishes,
        categories: c.categories,
        isActive: true,
      });
    }
    console.log(`[seed] Seeded ${STARTER_COLORS.length} starter paint colours.`);
  }

  const existingPatternsCount = await Pattern.countDocuments();
  if (existingPatternsCount === 0) {
    const starterPatterns = [
      {
        name: 'Classic Linen Stripes',
        description: 'Subtle vertical warm stripe pattern for accent walls',
        category: 'Geometric',
        bg: [233, 223, 209],
        accent: [201, 111, 74],
        mode: 'stripes',
      },
      {
        name: 'Modern Architectural Grid',
        description: 'Clean minimalist square tile geometry',
        category: 'Geometric',
        bg: [242, 236, 225],
        accent: [120, 134, 107],
        mode: 'grid',
      },
      {
        name: 'Botanical Petal Motif',
        description: 'Soft repeating floral diamond motif',
        category: 'Floral',
        bg: [247, 243, 236],
        accent: [111, 163, 184],
        mode: 'floral',
      },
    ];

    for (const p of starterPatterns) {
      const pngBuffer = await createTilePngBuffer(p.bg, p.accent, p.mode);
      const uploaded = await uploadImageBuffer(pngBuffer, { folder: 'patterns', format: 'png' });
      await Pattern.create({
        name: p.name,
        description: p.description,
        category: p.category,
        imageUrl: uploaded.url,
        publicId: uploaded.publicId,
        dimensions: { width: 32, height: 32 },
        scalingInfo: { scale: 1, repeat: 'repeat' },
        isActive: true,
      });
    }
    console.log(`[seed] Seeded ${starterPatterns.length} starter patterns.`);
  }

  console.log('[seed] Completed successfully.');
  process.exit(0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seed().catch((err) => {
    console.error('[seed] Failed:', err);
    process.exit(1);
  });
}
