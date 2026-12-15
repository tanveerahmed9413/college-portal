import api from '../../../shared/service/axios';

export const saveProfile = (data) => api.put('/student/profile', data);
export const postComplaint = (data) => api.post('/student/complaints', data);
export const submitAssignment = (id, body) => api.post(`/student/assignments/${id}/submit`, body);
