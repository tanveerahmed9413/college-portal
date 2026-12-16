import api from '../shared/service/axios';

// Local uploads (/uploads/...) ke liye backend origin.
// VITE_FILE_URL na ho to VITE_API_URL (https://api.com/api) se origin nikal lete hain.
const fileBase = () => {
  const explicit = import.meta.env.VITE_FILE_URL;
  if (explicit) return explicit.replace(/\/+$/, '');
  const apiUrl = import.meta.env.VITE_API_URL;
  if (apiUrl && /^https?:\/\//.test(apiUrl)) return apiUrl.replace(/\/api\/?$/, '').replace(/\/+$/, '');
  return '';
};

// ImageKit gives a full https url, local uploads give /uploads/name
export const fileUrl = (path) => {
  if (!path) return '#';
  return /^(https?:)?\/\//.test(path) ? path : `${fileBase()}${path}`;
};

// CSV / file download (token header ke saath)
export const downloadFile = async (url, params, filename) => {
  const res = await api.get(url, { params, responseType: 'blob' });
  const href = URL.createObjectURL(res.data);
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(href);
};
