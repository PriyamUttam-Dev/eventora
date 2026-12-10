import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import multer from 'multer';
import { customAlphabet } from 'nanoid';
import { ApiError } from '../utils/ApiError.js';

export const UPLOAD_DIR = path.resolve('uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const fileId = customAlphabet('abcdefghijklmnopqrstuvwxyz0123456789', 16);

// Never trust the original filename: random name + whitelisted extension only.
const newName = (file) => `${Date.now()}-${fileId()}${EXT[file.mimetype] || ''}`;

/** Files live in MongoDB (GridFS bucket "uploads"), so they survive restarts and redeploys. */
export const uploadsBucket = () => new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'uploads' });

/** A multer storage engine that streams each file straight into GridFS (no temp files on disk). */
const storage = {
  _handleFile(_req, file, cb) {
    const filename = newName(file);
    const upload = uploadsBucket().openUploadStream(filename, { metadata: { contentType: file.mimetype, originalName: file.originalname } });
    let size = 0;
    file.stream.on('data', (chunk) => {
      size += chunk.length;
    });
    file.stream.pipe(upload).on('error', cb).on('finish', () => cb(null, { filename, size, id: upload.id }));
  },
  _removeFile(_req, file, cb) {
    // Called when a later file in the same request fails (e.g. too large): don't leave orphans.
    if (!file.id) return cb(null);
    uploadsBucket().delete(file.id).then(() => cb(null), () => cb(null));
  },
};

/** GET /uploads/:name — streams a file from GridFS, falling back to the local uploads folder. */
export async function serveUpload(req, res, next) {
  const name = req.params.name;
  if (!/^[\w.-]+$/.test(name)) return next();
  const [file] = await uploadsBucket().find({ filename: name }).limit(1).toArray();
  if (!file) return next();
  const type = file.metadata?.contentType || 'application/octet-stream';
  res.set({
    'Content-Type': type,
    'Content-Length': String(file.length),
    'Cache-Control': 'public, max-age=604800, immutable',
  });
  // Only images render inline; documents (PDF/Word) always download.
  if (!type.startsWith('image/')) res.set('Content-Disposition', `attachment; filename="${name}"`);
  uploadsBucket().openDownloadStream(file._id).on('error', next).pipe(res);
}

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
