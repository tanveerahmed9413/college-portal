import api from '../../../shared/services/axios';

export const saveProfile = (data) => api.put('/student/profile', data);
export const postComplaint = (data) => api.post('/student/complaints', data);
export const submitAssignment = (id, body) => api.post(`/student/assignments/${id}/submit`, body);
