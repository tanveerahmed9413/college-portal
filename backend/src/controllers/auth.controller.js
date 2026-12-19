import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import Role from '../models/Role.js';
import Student from '../models/Student.js';
import Faculty from '../models/Faculty.js';
import AuditLog from '../models/AuditLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';
import { sendMail } from '../services/mail.service.js';
import { saveFile, deleteLocalFile } from '../services/storage.service.js';

const sign = (user) => jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpires });

const buildSession = async (user) => {
  const role = await Role.findOne({ name: user.role }).lean();
  const permissions = user.role === 'admin' ? ['*'] : role?.permissions || [];
  let profile = null;
  if (user.role === 'student') {
    profile = await Student.findOne({ user: user._id }).populate('course', 'name code').lean();
  } else if (user.role === 'faculty') {
    profile = await Faculty.findOne({ user: user._id }).populate('department', 'name code').lean();
  }
  return { id: user._id, name: user.name, email: user.email, phone: user.phone, avatar: user.avatar || null, role: user.role, permissions, profile };
};

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw httpError(400, 'Email and password are required');

  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw httpError(401, 'Invalid email or password');
  if (!user.isActive) throw httpError(403, 'Your account is deactivated. Please contact the admin.');

  user.lastLogin = new Date();
  await user.save();

  await AuditLog.create({
    user: user._id,
    userName: user.name,
    role: user.role,
    action: 'LOGIN',
    entity: 'auth',
    method: 'POST',
    path: '/api/auth/login',
    status: 200,
    ip: req.ip,
  });

  res.json({ success: true, token: sign(user), user: await buildSession(user) });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: await buildSession(req.user) });
});

export const updateMe = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  if (name) req.user.name = name;
  if (phone !== undefined) req.user.phone = phone;
  await req.user.save();
  res.json({ success: true, message: 'Profile updated', user: await buildSession(req.user) });
});

// Profile photo (sab roles ke liye): PUT /api/auth/avatar  (multipart, field name = "avatar")
export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw httpError(400, 'Please select a profile photo.');
  }

  const avatarUrl = await saveFile(req.file);

  req.user.avatar = avatarUrl;
  await req.user.save();

  res.json({
    success: true,
    message: 'Profile photo updated',
    user: await buildSession(req.user),
  });
});

export const removeAvatar = asyncHandler(async (req, res) => {
  const old = req.user.avatar;
  req.user.avatar = undefined;
  await req.user.save();
  deleteLocalFile(old);
  res.json({ success: true, message: 'Profile photo removed', user: await buildSession(req.user) });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) throw httpError(400, 'New password must be at least 6 characters');
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword || ''))) throw httpError(400, 'Current password is incorrect');
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password updated successfully' });
});

// Step 1: email -> 6 digit OTP (valid 10 minutes). Same answer whether the email exists or not.
export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (user && user.isActive) {
    user.otp = String(Math.floor(100000 + Math.random() * 900000));
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();
    await sendMail(user.email, 'Reset your password', `Your OTP is ${user.otp}. It is valid for 10 minutes.`);
  }
  res.json({ success: true, message: 'If this email is registered, an OTP has been sent' });
});

// Step 2: OTP + new password
export const resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, newPassword } = req.body;
  const user = await User.findOne({ email }).select('+otp +otpExpires');
  if (!user || !user.otp || user.otp !== String(otp) || user.otpExpires < new Date()) {
    throw httpError(400, 'Wrong or expired OTP');
  }
  user.password = newPassword;
  user.otp = undefined;
  user.otpExpires = undefined;
  await user.save();
  res.json({ success: true, message: 'Password changed. You can sign in now.' });
});
