import Notice from '../../models/Notice.js';
import Complaint from '../../models/Complaint.js';
import Student from '../../models/Student.js';
import Setting from '../../models/Setting.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { httpError } from '../../utils/httpError.js';
import { cleanBody } from '../../utils/clean.js';
import { notifyNotice, notifyUsers } from '../../utils/notify.js';

// ---------------- Notices ----------------
export const listNotices = asyncHandler(async (req, res) => {
  const data = await Notice.find({ $or: [{ createdBy: req.user._id }, { audience: { $in: ['all', 'faculty'] } }] })
    .populate('course', 'name code')
    .sort('-createdAt')
    .limit(100);
  res.json({ success: true, data });
});

export const createNotice = asyncHandler(async (req, res) => {
  const setting = await Setting.get();
  if (!setting.allowFacultyNotices) throw httpError(403, 'Faculty notices are disabled by admin');

  const body = cleanBody(req.body);
  if (!['all', 'students'].includes(body.audience || 'students')) body.audience = 'students';
  const notice = await Notice.create({
    ...body,
    audience: body.audience || 'students',
    createdBy: req.user._id,
    createdByName: req.user.name,
    createdByRole: 'faculty',
  });
  await notifyNotice(notice);
  res.status(201).json({ success: true, message: 'Notice published', data: notice });
});

export const deleteNotice = asyncHandler(async (req, res) => {
  const result = await Notice.deleteOne({ _id: req.params.id, createdBy: req.user._id });
  if (!result.deletedCount) throw httpError(404, 'Notice not found (you can delete only your own notices)');
  res.json({ success: true, message: 'Notice deleted' });
});

// ---------------- Student queries ----------------
export const listQueries = asyncHandler(async (req, res) => {
  const filter = { faculty: req.faculty._id };
  if (req.query.status) filter.status = req.query.status;
  const data = await Complaint.find(filter)
    .populate({ path: 'student', select: 'rollNo user', populate: { path: 'user', select: 'name' } })
    .sort('-createdAt')
    .limit(200);
  res.json({ success: true, data });
});

export const replyQuery = asyncHandler(async (req, res) => {
  const query = await Complaint.findOne({ _id: req.params.id, faculty: req.faculty._id });
  if (!query) throw httpError(404, 'Query not found');
  if (!req.body.reply || !req.body.reply.trim()) throw httpError(400, 'Reply cannot be empty');

  query.reply = req.body.reply.trim();
  query.repliedBy = req.user._id;
  query.repliedAt = new Date();
  query.status = 'resolved';
  await query.save();

  const student = await Student.findById(query.student).select('user');
  if (student) {
    await notifyUsers([student.user], {
      title: `${req.user.name} replied to your query`,
      message: query.subject,
      type: 'complaint',
    });
  }
  res.json({ success: true, message: 'Reply sent', data: query });
});
