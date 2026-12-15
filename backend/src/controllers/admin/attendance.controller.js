import Attendance from '../../models/Attendance.js';
import AttendanceCorrection from '../../models/AttendanceCorrection.js';
import Student from '../../models/Student.js';
import Setting from '../../models/Setting.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { httpError } from '../../utils/httpError.js';
import { notifyUsers } from '../../utils/notify.js';
import { studentStats } from '../../utils/attendance.js';

const buildFilter = (q) => {
  const filter = {};
  if (q.course) filter.course = q.course;
  if (q.semester) filter.semester = Number(q.semester);
  if (q.subject) filter.subject = q.subject;
  if (q.from || q.to) {
    filter.date = {};
    if (q.from) filter.date.$gte = q.from;
    if (q.to) filter.date.$lte = q.to;
  }
  return filter;
};

// Class sessions list (kisne, kab, kitne present)
export const listSessions = asyncHandler(async (req, res) => {
  const docs = await Attendance.find(buildFilter(req.query))
    .populate('subject', 'name code')
    .populate('course', 'code')
    .populate('markedBy', 'name')
    .sort('-date')
    .limit(300)
    .lean();
  const data = docs.map((d) => {
    const counted = d.records.filter((r) => r.status !== 'leave');
    const present = counted.filter((r) => r.status !== 'absent').length;
    return {
      _id: d._id,
      date: d.date,
      subject: d.subject,
      course: d.course,
      semester: d.semester,
      markedBy: d.markedBy,
      total: counted.length,
      present,
      absent: counted.length - present,
    };
  });
  res.json({ success: true, count: data.length, data });
});

// Student-wise percentage + shortage flag
export const summary = asyncHandler(async (req, res) => {
  const setting = await Setting.get();
  const threshold = setting.attendanceThreshold;
  const docs = await Attendance.find(buildFilter(req.query)).select('records').lean();

  const studentFilter = {};
  if (req.query.course) studentFilter.course = req.query.course;
  if (req.query.semester) studentFilter.semester = Number(req.query.semester);
  const students = await Student.find(studentFilter)
    .populate('user', 'name')
    .populate('course', 'code')
    .sort('rollNo')
    .lean();

  const rows = students.map((s) => {
    const stats = studentStats(docs, s._id);
    return {
      _id: s._id,
      rollNo: s.rollNo,
      name: s.user?.name,
      course: s.course?.code,
      semester: s.semester,
      ...stats,
      shortage: stats.total > 0 && stats.percentage < threshold,
    };
  });
  res.json({ success: true, threshold, sessions: docs.length, data: rows });
});

export const listCorrections = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const data = await AttendanceCorrection.find(filter)
    .populate('subject', 'name code')
    .populate({ path: 'student', select: 'rollNo user', populate: { path: 'user', select: 'name' } })
    .populate('requestedBy', 'name')
    .sort('-createdAt')
    .limit(300);
  res.json({ success: true, count: data.length, data });
});

export const reviewCorrection = asyncHandler(async (req, res) => {
  const { status, reviewNote } = req.body;
  if (!['approved', 'rejected'].includes(status)) throw httpError(400, 'Status must be approved or rejected');

  const correction = await AttendanceCorrection.findById(req.params.id);
  if (!correction) throw httpError(404, 'Correction request not found');
  if (correction.status !== 'pending') throw httpError(409, 'This request is already reviewed');

  if (status === 'approved') {
    const attendance = await Attendance.findById(correction.attendance);
    if (!attendance) throw httpError(404, 'Original attendance sheet not found');
    const record = attendance.records.find((r) => String(r.student) === String(correction.student));
    if (record) {
      record.status = correction.requestedStatus;
      await attendance.save();
    }
  }

  correction.status = status;
  correction.reviewedBy = req.user._id;
  correction.reviewNote = reviewNote;
  await correction.save();

  await notifyUsers([correction.requestedBy], {
    title: `Attendance correction ${status}`,
    message: `Your correction request for ${correction.date} was ${status}.${reviewNote ? ` Note: ${reviewNote}` : ''}`,
    type: 'attendance',
  });
  res.json({ success: true, message: `Request ${status}`, data: correction });
});
