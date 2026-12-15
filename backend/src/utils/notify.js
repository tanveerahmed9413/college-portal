import Notification from '../models/Notification.js';
import User from '../models/User.js';
import Student from '../models/Student.js';

export const notifyUsers = async (userIds, { title, message, type = 'info' }) => {
  const ids = [...new Set((userIds || []).filter(Boolean).map(String))];
  if (!ids.length) return;
  await Notification.insertMany(ids.map((user) => ({ user, title, message, type })));
};

export const notifyRoles = async (roles, payload) => {
  const users = await User.find({ role: { $in: roles }, isActive: true }).select('_id');
  await notifyUsers(users.map((u) => u._id), payload);
};

export const notifyNotice = async (notice) => {
  const roles =
    notice.audience === 'students' ? ['student'] : notice.audience === 'faculty' ? ['faculty'] : ['student', 'faculty'];
  let ids = [];
  if (notice.course && roles.includes('student')) {
    const students = await Student.find({ course: notice.course }).select('user');
    ids = students.map((s) => s.user);
    if (roles.includes('faculty')) {
      const faculty = await User.find({ role: 'faculty', isActive: true }).select('_id');
      ids.push(...faculty.map((f) => f._id));
    }
  } else {
    const users = await User.find({ role: { $in: roles }, isActive: true }).select('_id');
    ids = users.map((u) => u._id);
  }
  ids = ids.filter((id) => String(id) !== String(notice.createdBy));
  await notifyUsers(ids, { title: `New notice: ${notice.title}`, message: String(notice.body).slice(0, 140), type: 'notice' });
};
