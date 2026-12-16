import api from "../../../shared/service/axios";

export const loginRequest = (data) =>
  api.post("/auth/login", data);

export const getMe = () =>
  api.get("/auth/me");

// Profile photo: file = File object from <input type="file">
export const uploadAvatar = (file) => {
  const fd = new FormData();
  fd.append('avatar', file);
  return api.put("/auth/avatar", fd);
};

export const removeAvatar = () => api.delete("/auth/avatar");

export const changePassword = (data) =>
  api.put("/auth/password", data);

export const forgotPassword = (data) =>
  api.post("/auth/forgot-password", data);

export const resetPassword = (data) =>
  api.post("/auth/reset-password", data);