import path from 'path';
import multer from 'multer';
import { saveFile } from '../services/storage.service.js';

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

// Routes keep using upload.single('file') like before
export const upload = { single: (field) => [memory.single(field), storeFile] };

export const filePath = (file) => file?.url;
