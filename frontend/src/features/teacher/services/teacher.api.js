import api from '../../../shared/services/axios';
import { downloadFile } from '../../../utils/file';

// Backend route prefix is /faculty (role name in database is "faculty")
export const saveProfile = (data) => api.put('/faculty/profile', data);
export const saveAttendance = (data) => api.post('/faculty/attendance', data);
export const requestCorrection = (data) => api.post('/faculty/attendance/corrections', data);
export const downloadAttendanceReport = (params, code) =>
  downloadFile('/faculty/attendance/report', { ...params, format: 'csv' }, `attendance-${code || 'class'}.csv`);
export const addAssignment = (body) => api.post('/faculty/assignments', body);
export const deleteAssignment = (id) => api.delete(`/faculty/assignments/${id}`);
export const gradeSubmission = (id, data) => api.put(`/faculty/assignments/${id}/grade`, data);
export const addMaterial = (body) => api.post('/faculty/materials', body);
export const deleteMaterial = (id) => api.delete(`/faculty/materials/${id}`);
export const saveMarks = (data) => api.post('/faculty/marks', data);
export const addNotice = (data) => api.post('/faculty/notices', data);
export const deleteNotice = (id) => api.delete(`/faculty/notices/${id}`);
export const replyQuery = (id, data) => api.put(`/faculty/queries/${id}`, data);
