import api from '../../../shared/services/axios';
import { downloadFile } from '../../../utils/file';

// Simple list/create/update/delete pages use CrudPage (endpoint /admin/...).
// Calls that need their own function are here.
export const reviewCorrection = (id, data) => api.put(`/admin/attendance/corrections/${id}`, data);
export const addPayment = (feeId, data) => api.post(`/admin/fees/${feeId}/payments`, data);
export const bulkAssignFees = (data) => api.post('/admin/fees/bulk', data);
export const saveSettings = (data) => api.put('/admin/settings', data);
export const saveRole = (role, data) => api.put(`/admin/roles/${role}`, data);
export const replyComplaint = (id, data) => api.put(`/admin/complaints/${id}`, data);
export const exportReport = (type) => downloadFile(`/admin/reports/export/${type}`, null, `${type}-report.csv`);
