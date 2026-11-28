import { SystemConfig } from '../models/SystemConfig.js';
import { DEFAULT_CONFIGS } from '../utils/defaults.js';

export async function ensureDefaultConfigs() {
  for (const cfg of DEFAULT_CONFIGS) {
    await SystemConfig.updateOne(
      { key: cfg.key },
      { $setOnInsert: { key: cfg.key, value: cfg.value, description: cfg.description } },
      { upsert: true }
    );
  }
}

export async function getConfigMap() {
  const defaultsMap = Object.fromEntries(DEFAULT_CONFIGS.map((c) => [c.key, c.value]));
  const docs = await SystemConfig.find({}).lean();
  for (const doc of docs) {
    defaultsMap[doc.key] = doc.value;
  }
  return defaultsMap;
}
