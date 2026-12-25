import multer from 'multer';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { env } from '../config/env.js';

if (!fs.existsSync(env.uploadDir)) {
  fs.mkdirSync(env.uploadDir, { recursive: true });
}

const ALLOWED_MIME = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
]);

const ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png']);

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    cb(null, env.uploadDir);
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_EXT.has(ext) ? ext : ALLOWED_MIME.get(file.mimetype) || '.jpg';
    const random = crypto.randomBytes(10).toString('hex');
    cb(null, `ev_${Date.now()}_${random}${safeExt}`);
  },
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_MIME.has(file.mimetype) || !ALLOWED_EXT.has(ext)) {
    const err = new Error('Only JPG, JPEG, and PNG images are allowed.');
    err.statusCode = 400;
    return cb(err, false);
  }
  return cb(null, true);
}

export const uploadEvidence = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.maxFileSizeBytes,
    files: 5,
  },
});
