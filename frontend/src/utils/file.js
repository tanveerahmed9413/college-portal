import api from '../shared/service/axios';

// ImageKit gives a full https url, local uploads give /uploads/name
export const fileUrl = (path) => {
  if (!path) return '#';
  return /^https?:\/\//.test(path) ? path : `${import.meta.env.VITE_FILE_URL || ''}${path}`;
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
