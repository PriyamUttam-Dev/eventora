import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { customAlphabet } from 'nanoid';
import { ApiError } from '../utils/ApiError.js';

export const UPLOAD_DIR = path.resolve('uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const fileId = customAlphabet('abcdefghijklmnopqrstuvwxyz0123456789', 16);

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  // Never trust the original filename: random name + whitelisted extension only.
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${fileId()}${EXT[file.mimetype] || ''}`),
});

const EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
};

// SVG is deliberately excluded: it can carry <script> and would be served from our origin.
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const DOC_TYPES = [
  ...IMAGE_TYPES,
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const filter = (allowed) => (_req, file, cb) => {
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(ApiError.badRequest(`Unsupported file type: ${file.mimetype}`));
};

export const imageUpload = multer({
  storage,
  fileFilter: filter(IMAGE_TYPES),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

// Used by the public registration form when the organizer adds a "file" field.
export const registrationUpload = multer({
  storage,
  fileFilter: filter(DOC_TYPES),
  limits: { fileSize: 5 * 1024 * 1024, files: 5, fields: 60 },
});
