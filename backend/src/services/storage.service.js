
import { imagekitEnabled, uploadToImageKit } from './imagekit.service.js';
import { httpError } from '../utils/httpError.js';

// All files must be uploaded to ImageKit.

export const saveFile = async (file) => {
  if (!file || !file.buffer) {
    throw httpError(400, 'No file provided for upload.');
  }

  if (!imagekitEnabled()) {
    throw httpError(
      503,
      'ImageKit is not configured. Please check ImageKit environment variables.'
    );
  }

  return await uploadToImageKit(file);
};

// ImageKit files are stored remotely.
export const deleteLocalFile = async () => {
  return;
};
