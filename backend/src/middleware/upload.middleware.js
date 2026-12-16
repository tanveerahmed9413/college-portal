import path from 'path';
import multer from 'multer';
import { saveFile } from '../services/storage.service.js';
import { httpError } from '../utils/httpError.js';

const ALLOWED = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.txt', '.zip', '.png', '.jpg', '.jpeg'];

const memory = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED.includes(ext)) return cb(new Error(`File type ${ext || 'unknown'} is not allowed`));
    cb(null, true);
  },
});

// After multer: store the file (ImageKit or local) and keep the final url in req.file.url
const storeFile = async (req, res, next) => {
  try {
    if (req.file) req.file.url = await saveFile(req.file);
    next();
  } catch (err) {
    next(err);
  }
};

// ---------- Image only upload (profile photo) ----------
const IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.webp'];
const IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp'];

const imageMemory = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!IMAGE_EXT.includes(ext) || !IMAGE_MIME.includes(file.mimetype)) {
      return cb(new Error(`File type ${ext || 'unknown'} is not allowed (use JPG, PNG or WEBP)`));
    }
    cb(null, true);
  },
});

// Extension / mimetype fake ho sakte hain, isliye file ke pehle bytes (magic number) bhi check karte hain
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const looksLikeImage = (b) =>
  b.length > 12 &&
  ((b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) || // JPEG
    b.subarray(0, 8).equals(PNG_SIG) || // PNG
    (b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP')); // WEBP

const imageSingle = (field) => [
  (req, res, next) =>
    imageMemory.single(field)(req, res, (err) => {
      if (err?.code === 'LIMIT_FILE_SIZE') return next(httpError(400, 'Image must be smaller than 2 MB'));
      next(err);
    }),
  (req, res, next) => {
    if (!req.file) return next(httpError(400, 'Please choose an image'));
    if (!looksLikeImage(req.file.buffer)) return next(httpError(400, 'This file is not a valid image'));
    next();
  },
  storeFile,
];

// Routes keep using upload.single('file') like before; upload.image('avatar') = images only
export const upload = { single: (field) => [memory.single(field), storeFile], image: imageSingle };

export const filePath = (file) => file?.url;
