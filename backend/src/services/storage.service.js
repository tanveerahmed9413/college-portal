import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { imagekitEnabled, uploadToImageKit } from './imagekit.service.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = path.resolve(__dirname, '../../uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Purani local file delete (ImageKit url / bahar ki path ko ignore karta hai)
export const deleteLocalFile = (url) => {
  if (!url || !url.startsWith('/uploads/')) return;
  const file = path.resolve(UPLOAD_DIR, path.basename(url));
  if (file.startsWith(UPLOAD_DIR + path.sep)) fs.promises.unlink(file).catch(() => {});
};

// ImageKit keys present -> upload to ImageKit, otherwise keep the file in backend/uploads
export const saveFile = async (file) => {
  if (imagekitEnabled()) return uploadToImageKit(file);

  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const ext = path.extname(file.originalname).toLowerCase();
  const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);
  const name = `${Date.now()}-${base}${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), file.buffer);
  return `/uploads/${name}`;
};
