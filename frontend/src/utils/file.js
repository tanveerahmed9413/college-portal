import api from '../shared/services/axios';

// Saari files ImageKit par hain (full https URL). Local /uploads ka koi support nahi.
export const fileUrl = (path) => (path ? path : '#');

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