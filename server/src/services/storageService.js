import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

/**
 * Storage abstraction currently backed by private local disk (`server/uploads/`).
 * To switch to Cloudinary/S3 later, swap these three methods without changing controllers.
 */
export async function ensureUploadDir() {
  await fs.mkdir(env.uploadDir, { recursive: true });
}

export function resolveSafeUploadPath(filename) {
  const safeName = path.basename(String(filename || ''));
  const resolved = path.resolve(env.uploadDir, safeName);
  if (!resolved.startsWith(path.resolve(env.uploadDir) + path.sep)) {
    return null;
  }
  return resolved;
}

export async function fileExists(filename) {
  const target = resolveSafeUploadPath(filename);
  if (!target) return false;
  try {
    await fs.access(target);
    return true;
  } catch {
    return false;
  }
}

export async function deleteUploadedFile(filename) {
  const target = resolveSafeUploadPath(filename);
  if (!target) return;
  try {
    await fs.unlink(target);
  } catch {
    // Ignore missing files on cleanup.
  }
}
