import Role from '../../models/Role.js';
import Setting from '../../models/Setting.js';
import AuditLog from '../../models/AuditLog.js';
import Complaint from '../../models/Complaint.js';
import Student from '../../models/Student.js';
import { PERMISSION_CATALOG, ALL_PERMISSION_KEYS } from '../../config/permissions.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { httpError } from '../../utils/httpError.js';
import { notifyUsers } from '../../utils/notify.js';

// ---------- Roles & Permissions ----------
export const listRoles = asyncHandler(async (req, res) => {
  const roles = await Role.find().lean();
  res.json({ success: true, data: roles, catalog: PERMISSION_CATALOG });
});

export const updateRole = asyncHandler(async (req, res) => {
  const role = await Role.findOne({ name: req.params.name });
  if (!role) throw httpError(404, 'Role not found');
  if (role.locked) throw httpError(403, 'Admin role cannot be modified');

  const permissions = Array.isArray(req.body.permissions) ? req.body.permissions : [];
  const valid = permissions.filter((p) => ALL_PERMISSION_KEYS.includes(p));
  role.permissions = [...new Set(valid)];
  await role.save();
  res.json({ success: true, message: `${role.name} permissions updated`, data: role });
});

// ---------- Settings ----------
export const getSettings = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await Setting.get() });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const setting = await Setting.get();
  const allowed = ['collegeName', 'academicYear', 'attendanceThreshold', 'contactEmail', 'contactPhone', 'address', 'allowFacultyNotices'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) setting[key] = req.body[key];
  }
  await setting.save();
  res.json({ success: true, message: 'Settings saved', data: setting });
});

// ---------- Audit logs ----------
export const listAuditLogs = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.entity) filter.entity = req.query.entity;
  if (req.query.search) {
    const rx = new RegExp(String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ userName: rx }, { action: rx }, { path: rx }];
  }
  const limit = Math.min(Number(req.query.limit) || 300, 1000);
  const data = await AuditLog.find(filter).sort('-createdAt').limit(limit).lean();
  res.json({ success: true, count: data.length, data });
});

// ---------- Complaints (admin ko bheje gaye) ----------
export const listComplaints = asyncHandler(async (req, res) => {
  const filter = { targetRole: 'admin' };
  if (req.query.status) filter.status = req.query.status;
  const data = await Complaint.find(filter)
    .populate({ path: 'student', select: 'rollNo user', populate: { path: 'user', select: 'name' } })
    .sort('-createdAt')
    .limit(500);
  res.json({ success: true, count: data.length, data });
});

export const replyComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) throw httpError(404, 'Complaint not found');

  const { status, reply } = req.body;
  if (status && ['open', 'in_progress', 'resolved'].includes(status)) complaint.status = status;
  if (reply) {
    complaint.reply = reply;
    complaint.repliedBy = req.user._id;
    complaint.repliedAt = new Date();
  }
  await complaint.save();

  const student = await Student.findById(complaint.student).select('user');
  if (student) {
    await notifyUsers([student.user], {
      title: `Update on your ${complaint.type}`,
      message: `"${complaint.subject}" is now ${complaint.status.replace('_', ' ')}.`,
      type: 'complaint',
    });
  }
  res.json({ success: true, message: 'Complaint updated', data: complaint });
});
