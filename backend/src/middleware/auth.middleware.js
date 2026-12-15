import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import Role from '../models/Role.js';
import Student from '../models/Student.js';
import Faculty from '../models/Faculty.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { httpError } from '../utils/httpError.js';

// 1) Token verify + user + role permissions load
export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw httpError(401, 'Please login to continue');

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch {
    throw httpError(401, 'Session expired. Please login again');
  }

  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) throw httpError(401, 'Account not found or deactivated');

  const role = await Role.findOne({ name: user.role }).lean();
  req.user = user;
  req.permissions = user.role === 'admin' ? ['*'] : role?.permissions || [];
  next();
});

// 2) Role level guard: authorize('admin'), authorize('faculty', 'admin')
export const authorize =
  (...roles) =>
  (req, res, next) =>
    roles.includes(req.user.role) ? next() : next(httpError(403, 'You do not have access to this section'));

// 3) Permission level guard: can('attendance:write')
export const can = (permission) => (req, res, next) =>
  req.permissions.includes('*') || req.permissions.includes(permission)
    ? next()
    : next(httpError(403, `Permission required: ${permission}`));

// 4) Faculty / Student profile ko req par attach karta hai
export const loadProfile = asyncHandler(async (req, res, next) => {
  if (req.user.role === 'faculty') {
    req.faculty = await Faculty.findOne({ user: req.user._id });
    if (!req.faculty) throw httpError(404, 'Faculty profile not found. Contact admin.');
  } else if (req.user.role === 'student') {
    req.student = await Student.findOne({ user: req.user._id });
    if (!req.student) throw httpError(404, 'Student profile not found. Contact admin.');
  }
  next();
});
