import Attendance from '../../models/Attendance.js';
import AttendanceCorrection from '../../models/AttendanceCorrection.js';
import Student from '../../models/Student.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { httpError } from '../../utils/httpError.js';
import { ownSubject } from '../../utils/ownership.js';
import { studentStats, todayStr } from '../../utils/attendance.js';
import { toCSV, sendCSV } from '../../utils/csv.js';
import { notifyRoles } from '../../utils/notify.js';

const STATUSES = ['present', 'absent', 'late', 'leave'];

const withNames = (query) =>
  query.populate({ path: 'records.student', select: 'rollNo user', populate: { path: 'user', select: 'name' } });

// Kisi subject + date ki attendance sheet (agar pehle se mark ho chuki ho)
export const getSheet = asyncHandler(async (req, res) => {
  const subject = await ownSubject(req, req.query.subject);
  const date = req.query.date || todayStr();
  const sheet = await withNames(Attendance.findOne({ subject: subject._id, date }));
  res.json({ success: true, data: sheet });
});

export const markAttendance = asyncHandler(async (req, res) => {
  const { subject: subjectId, date, records } = req.body;
  const subject = await ownSubject(req, subjectId);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw httpError(400, 'Date must be in YYYY-MM-DD format');
  if (date > todayStr()) throw httpError(400, 'Attendance cannot be marked for a future date');
  if (!Array.isArray(records) || !records.length) throw httpError(400, 'Attendance records are required');

  const exists = await Attendance.exists({ subject: subject._id, date });
  if (exists) {
    throw httpError(409, 'Attendance for this date is already marked. Use "Attendance Correction" to change it.');
  }

  const classIds = new Set(
    (await Student.find({ course: subject.course, semester: subject.semester }).select('_id')).map((s) => String(s._id))
  );
  const clean = records
    .filter((r) => classIds.has(String(r.student)))
    .map((r) => ({ student: r.student, status: STATUSES.includes(r.status) ? r.status : 'absent' }));
  if (!clean.length) throw httpError(400, 'No valid students in this attendance sheet');

  const sheet = await Attendance.create({
    subject: subject._id,
    course: subject.course,
    semester: subject.semester,
    date,
    records: clean,
    markedBy: req.user._id,
  });
  res.status(201).json({ success: true, message: `Attendance saved for ${clean.length} students`, data: sheet });
});

// Pichle sessions (correction request ke liye)
export const sessions = asyncHandler(async (req, res) => {
  const subject = await ownSubject(req, req.query.subject);
  const docs = await Attendance.find({ subject: subject._id }).sort('-date').limit(60).select('date records').lean();
  const data = docs.map((d) => ({
    _id: d._id,
    date: d.date,
    present: d.records.filter((r) => r.status === 'present' || r.status === 'late').length,
    total: d.records.length,
  }));
  res.json({ success: true, data });
});

export const requestCorrection = asyncHandler(async (req, res) => {
  const { attendance: attendanceId, student, requestedStatus, reason } = req.body;
  if (!STATUSES.includes(requestedStatus)) throw httpError(400, 'Invalid status');
  if (!reason || reason.trim().length < 5) throw httpError(400, 'Please give a proper reason (min 5 characters)');

  const sheet = await Attendance.findById(attendanceId);
  if (!sheet) throw httpError(404, 'Attendance sheet not found');
  await ownSubject(req, sheet.subject);

  const record = sheet.records.find((r) => String(r.student) === String(student));
  if (!record) throw httpError(404, 'Student not found in this attendance sheet');
  if (record.status === requestedStatus) throw httpError(400, 'Student is already marked with this status');

  const duplicate = await AttendanceCorrection.exists({ attendance: sheet._id, student, status: 'pending' });
  if (duplicate) throw httpError(409, 'A pending request already exists for this student and date');

  const correction = await AttendanceCorrection.create({
    attendance: sheet._id,
    subject: sheet.subject,
    student,
    date: sheet.date,
    currentStatus: record.status,
    requestedStatus,
    reason: reason.trim(),
    requestedBy: req.user._id,
  });
  await notifyRoles(['admin'], {
    title: 'Attendance correction requested',
    message: `${req.user.name} requested a correction for ${sheet.date}.`,
    type: 'attendance',
  });
  res.status(201).json({ success: true, message: 'Correction request sent to admin', data: correction });
});

export const myCorrections = asyncHandler(async (req, res) => {
  const data = await AttendanceCorrection.find({ requestedBy: req.user._id })
    .populate('subject', 'name code')
    .populate({ path: 'student', select: 'rollNo user', populate: { path: 'user', select: 'name' } })
    .sort('-createdAt')
    .limit(100);
  res.json({ success: true, data });
});

// Class attendance report (JSON preview ya CSV download)
export const report = asyncHandler(async (req, res) => {
  const subject = await ownSubject(req, req.query.subject);
  const filter = { subject: subject._id };
  if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = req.query.from;
    if (req.query.to) filter.date.$lte = req.query.to;
  }
  const [docs, students] = await Promise.all([
    Attendance.find(filter).select('records').lean(),
    Student.find({ course: subject.course, semester: subject.semester }).populate('user', 'name').sort('rollNo').lean(),
  ]);

  const rows = students.map((s) => ({ rollNo: s.rollNo, name: s.user?.name, ...studentStats(docs, s._id) }));

  if (req.query.format === 'csv') {
    const csv = toCSV(rows, [
      { label: 'Roll No', key: 'rollNo' },
      { label: 'Name', key: 'name' },
      { label: 'Total Classes', key: 'total' },
      { label: 'Present', key: 'present' },
      { label: 'Absent', key: 'absent' },
      { label: 'Late', key: 'late' },
      { label: 'Percentage', key: 'percentage' },
    ]);
    return sendCSV(res, `attendance-${subject.code}.csv`, csv);
  }
  res.json({ success: true, sessions: docs.length, data: rows });
});
