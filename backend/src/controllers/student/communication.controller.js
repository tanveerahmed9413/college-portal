import Notification from '../../models/Notification.js';
import Complaint from '../../models/Complaint.js';
import Subject from '../../models/Subject.js';
import Faculty from '../../models/Faculty.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { httpError } from '../../utils/httpError.js';
import { notifyRoles, notifyUsers } from '../../utils/notify.js';

// ---------------- Notifications ----------------
export const listNotifications = asyncHandler(async (req, res) => {
  const data = await Notification.find({ user: req.user._id }).sort('-createdAt').limit(80);
  res.json({ success: true, unread: data.filter((n) => !n.read).length, data });
});

export const markRead = asyncHandler(async (req, res) => {
  await Notification.updateOne({ _id: req.params.id, user: req.user._id }, { read: true });
  res.json({ success: true });
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ success: true, message: 'All notifications marked as read' });
});

// ---------------- Complaints / Feedback / Queries ----------------
export const listComplaints = asyncHandler(async (req, res) => {
  const data = await Complaint.find({ student: req.student._id })
    .populate({ path: 'faculty', select: 'user', populate: { path: 'user', select: 'name' } })
    .sort('-createdAt');
  res.json({ success: true, data });
});

export const createComplaint = asyncHandler(async (req, res) => {
  const { type, category, subject, message, targetRole, faculty } = req.body;
  if (!subject || !message) throw httpError(400, 'Subject and message are required');

  const payload = {
    student: req.student._id,
    type: ['complaint', 'feedback', 'query'].includes(type) ? type : 'complaint',
    category: category || 'general',
    subject,
    message,
    targetRole: targetRole === 'faculty' ? 'faculty' : 'admin',
  };

  if (payload.targetRole === 'faculty') {
    if (!faculty) throw httpError(400, 'Select a faculty member');
    // sirf apne subjects wale faculty ko hi query bhej sakte hain
    const teaches = await Subject.exists({ faculty, course: req.student.course, semester: req.student.semester });
    if (!teaches) throw httpError(403, 'You can send queries only to your own faculty');
    payload.faculty = faculty;
  }

  const doc = await Complaint.create(payload);

  if (payload.targetRole === 'faculty') {
    const fac = await Faculty.findById(payload.faculty).select('user');
    if (fac) await notifyUsers([fac.user], { title: `New student ${payload.type}`, message: subject, type: 'complaint' });
  } else {
    await notifyRoles(['admin'], { title: `New student ${payload.type}`, message: subject, type: 'complaint' });
  }
  res.status(201).json({ success: true, message: 'Submitted successfully', data: doc });
});
