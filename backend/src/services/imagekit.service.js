import path from 'path';
import { env } from '../config/env.js';
import { httpError } from '../utils/httpError.js';

const ik = env.imagekit;

// FIX: pehle yahan env.IMAGEKIT_PRIVATE_KEY (undefined) padha ja raha tha, isliye ImageKit kabhi enable hi nahi hota tha.
// Keys env.imagekit.{publicKey, privateKey, urlEndpoint} me hoti hain.
export const imagekitEnabled = () => !!(ik.publicKey && ik.privateKey && ik.urlEndpoint);

let client;
const getClient = async () => {
  if (!client) {
    const { default: ImageKit } = await import('imagekit');
    client = new ImageKit({
      publicKey: ik.publicKey.trim(),
      privateKey: ik.privateKey.trim(),
      urlEndpoint: ik.urlEndpoint.trim().replace(/\/+$/, ''),
    });
  }
  return client;
};

// ImageKit ko safe file name chahiye (space / special chars hata do)
const safeName = (original = 'file') => {
  const ext = path.extname(original).toLowerCase();
  const base = path.basename(original, ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60) || 'file';
  return `${base}${ext}`;
};

// multer memory file -> public https url
export const uploadToImageKit = async (file, folder = 'college-portal') => {
  try {
    const client = await getClient();
    const res = await client.upload({
      file: file.buffer, // Buffer direct accept hota hai
      fileName: safeName(file.originalname),
      folder: `/${folder}`,
      useUniqueFileName: true,
    });
    return res.url;
  } catch (err) {
    // ImageKit SDK errors me kabhi message hota hai, kabhi sirf help
    const reason = err?.message || err?.help || 'check your ImageKit keys in .env';
    console.error('[ImageKit] upload failed:', err);
    throw httpError(502, `ImageKit upload failed: ${reason}`);
  }
};
