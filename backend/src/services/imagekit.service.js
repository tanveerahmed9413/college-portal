import path from 'path';
import { env } from '../config/env.js';
import { httpError } from '../utils/httpError.js';

const ik = env.imagekit || {};

// .env me log aksar value quotes ("...") ya extra spaces ke saath paste kar dete hain - yahan saaf kar dete hain
const clean = (v = '') => String(v).trim().replace(/^['"]+|['"]+$/g, '').trim();

const publicKey = clean(ik.publicKey);
const privateKey = clean(ik.privateKey);
// urlEndpoint: https:// na ho to laga do, trailing slash hata do
const urlEndpoint = clean(ik.urlEndpoint)
  ? clean(ik.urlEndpoint).replace(/^(?!https?:\/\/)/i, 'https://').replace(/\/+$/, '')
  : '';

// ImageKit folder configuration
export const imagekitFolder = clean(ik.folder || 'EduNexus').replace(/^\/+|\/+$/g, '');

export const imagekitEnabled = () => Boolean(publicKey && privateKey && urlEndpoint);

// Startup par sirf yeh batata hai ki kaunsi key missing hai (secret print nahi hota)
export const imagekitConfigStatus = () => ({
  publicKey: Boolean(publicKey),
  privateKey: Boolean(privateKey),
  urlEndpoint: Boolean(urlEndpoint),
  folder: imagekitFolder,
});

let client;

const getClient = async () => {
  if (!imagekitEnabled()) {
    const missing = Object.entries(imagekitConfigStatus())
      .filter(([k, v]) => k !== 'folder' && !v)
      .map(([k]) => k)
      .join(', ');
    throw httpError(
      503,
      `ImageKit credentials missing (${missing}). Set IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, IMAGEKIT_URL_ENDPOINT in backend .env / hosting env vars and restart.`,
    );
  }

  if (!client) {
    const mod = await import('imagekit');
    const ImageKit = mod.default?.default || mod.default || mod;
    client = new ImageKit({ publicKey, privateKey, urlEndpoint });
  }
  return client;
};

// Safe filename (ImageKit special characters pe fail ho jata hai)
const safeName = (original = 'file') => {
  const ext = path.extname(original).toLowerCase().replace(/[^a-z0-9.]/g, '');
  const base =
    path
      .basename(original, path.extname(original))
      .normalize('NFKD')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 60) || 'file';
  return `${base}${ext}`;
};

// ImageKit SDK Error object nahi, plain object reject karta hai ({ message, help, ... }) - use readable banao
const explain = (err) => {
  const raw = err?.message || err?.help || (typeof err === 'string' ? err : '');
  const text = String(raw);
  if (/invalid\s*(private)?\s*key|authentication|unauthor|401|403/i.test(text) || err?.$ResponseMetadata?.statusCode === 401) {
    return 'ImageKit authentication failed - Private Key / Public Key galat hain (dono same account ke hone chahiye).';
  }
  if (/ENOTFOUND|ECONNREFUSED|ETIMEDOUT|ECONNRESET|EAI_AGAIN|network|socket/i.test(text)) {
    return 'Backend server ImageKit tak pahunch nahi pa raha (network / firewall).';
  }
  return text || 'Unknown ImageKit error';
};

export const uploadToImageKit = async (file, folder = imagekitFolder) => {
  if (!file?.buffer?.length) {
    throw httpError(400, 'Invalid or empty file. Please choose the file again.');
  }

  const ik = await getClient(); // missing-credentials error yahin se seedha (503) jayega

  try {
    const response = await ik.upload({
      // base64 string sabhi SDK versions / Node versions par safe hai
      file: file.buffer.toString('base64'),
      fileName: safeName(file.originalname),
      folder: `/${folder}`,
      useUniqueFileName: true,
    });

    if (!response?.url) throw new Error('ImageKit did not return a file URL.');
    console.log('[ImageKit] Upload successful:', response.url);
    return response.url;
  } catch (err) {
    console.error('[ImageKit] Upload failed:', err?.message || err?.help || err);
    throw httpError(502, `ImageKit upload failed: ${explain(err)}`);
  }
};

// Credentials sahi hain ya nahi - real API call se check (GET /api/health/imagekit)
export const checkImageKit = async () => {
  const status = imagekitConfigStatus();
  if (!imagekitEnabled()) return { ok: false, config: status, error: 'Credentials missing' };
  try {
    const c = await getClient();
    await c.listFiles({ limit: 1 });
    return { ok: true, config: status };
  } catch (err) {
    return { ok: false, config: status, error: explain(err) };
  }
};
