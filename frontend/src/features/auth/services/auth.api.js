
import api from "../../../shared/services/axios";

// Login
export const loginRequest = (data) => {
  return api.post("/auth/login", data);
};

// Get logged-in user
export const getMe = () => {
  return api.get("/auth/me");
};

// Upload profile avatar to ImageKit
export const uploadAvatar = (file) => {
  const formData = new FormData();
  formData.append("avatar", file);

  return api.put("/auth/avatar", formData);
};

// Remove profile avatar
export const removeAvatar = () => {
  return api.delete("/auth/avatar");
};

// Change password
export const changePassword = (data) => {
  return api.put("/auth/password", data);
};

// Forgot password
export const forgotPassword = (data) => {
  return api.post("/auth/forgot-password", data);
};

// Reset password
export const resetPassword = (data) => {
  return api.post("/auth/reset-password", data);
};
