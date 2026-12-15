import { env } from '../config/env.js';

export const imagekitEnabled = () => !!(env.imagekit.privateKey && env.imagekit.publicKey && env.imagekit.urlEndpoint);

let client;
const getClient = async () => {
  if (!client) {
    const { default: ImageKit } = await import('imagekit');
    client = new ImageKit(env.imagekit);
  }
  return client;
};

// multer memory file -> public https url
export const uploadToImageKit = async (file, folder = 'college-portal') => {
  const ik = await getClient();
  const res = await ik.upload({ file: file.buffer, fileName: file.originalname, folder });
  return res.url;
};
