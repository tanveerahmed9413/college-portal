import Student from '../../models/Student.js';
import Subject from '../../models/Subject.js';
import Attendance from '../../models/Attendance.js';
import Assignment from '../../models/Assignment.js';
import Material from '../../models/Material.js';
import Fee from '../../models/Fee.js';
import Timetable from '../../models/Timetable.js';
import Event from '../../models/Event.js';
import Notice from '../../models/Notice.js';
import Marks from '../../models/Marks.js';
import Notification from '../../models/Notification.js';
import Setting from '../../models/Setting.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { studentStats } from '../../utils/attendance.js';
import { saveFile } from '../../services/storage.service.js';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const mySubjects = (student) =>
  Subject.find({ course: student.course, semester: student.semester })
    .populate({ path: 'faculty', select: 'user', populate: { path: 'user', select: 'name' } })
    .lean();

const timetablePopulate = [
  { path: 'subject', select: 'name code' },
  { path: 'faculty', select: 'user', populate: { path: 'user', select: 'name' } },
];

const classTimetable = (student) =>
  Timetable.find({ course: student.course, semester: student.semester, section: student.section })
    .populate(timetablePopulate)
    .sort('day startTime');

const noticeFilter = (student) => ({
  audience: { $in: ['all', 'students'] },
  $or: [{ course: null }, { course: student.course }],
});

// ---------------- Profile ----------------
export const getProfile = asyncHandler(async (req, res) => {
  const data = await Student.findById(req.student._id)
    .populate('user', 'name email phone avatar lastLogin')
    .populate({ path: 'course', select: 'name code department', populate: { path: 'department', select: 'name' } });
  res.json({ success: true, data });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { phone, address, guardianPhone } = req.body;

  if (phone !== undefined) {
    req.user.phone = phone;
  }

  if (req.file) {
    const avatarUrl = await saveFile(req.file);
    req.user.avatar = avatarUrl;
  }

  if (phone !== undefined || req.file) {
    await req.user.save();
  }

  if (address !== undefined) {
    req.student.address = address;
  }

  if (guardianPhone !== undefined) {
    req.student.guardianPhone = guardianPhone;
  }

  await req.student.save();

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      avatar: req.user.avatar,
      phone: req.user.phone,
      address: req.student.address,
      guardianPhone: req.student.guardianPhone,
    },
  });
});

// ---------------- Dashboard ----------------
export const dashboard = asyncHandler(async (req, res) => {
  const student = req.student;
  const subjects = await mySubjects(student);
  const subjectIds = subjects.map((s) => s._id);
  const today = new Date();

  const [attDocs, assignments, fees, todayClasses, events, notices, unread, setting] = await Promise.all([
    Attendance.find({ subject: { $in: subjectIds } }).select('records').lean(),
    Assignment.find({ course: student.course, semester: student.semester }).select('dueDate submissions.student').lean(),
    Fee.find({ student: student._id }).lean(),
    Timetable.find({ course: student.course, semester: student.semester, section: student.section, day: DAY_NAMES[today.getDay()] })
      .populate(timetablePopulate)
      .sort('startTime'),
    Event.find({ date: { $gte: new Date(today.toDateString()) } }).sort('date').limit(4).lean(),
    Notice.find(noticeFilter(student)).sort('-createdAt').limit(4).lean(),
    Notification.countDocuments({ user: req.user._id, read: false }),
    Setting.get(),
  ]);

  const attendance = studentStats(attDocs, student._id);
  
  const pendingAssignments = assignments.filter(
    (a) => !a.submissions.some((s) => String(s.student) === String(student._id)) && new Date(a.dueDate) >= today
  ).length;
  const feeTotal = fees.reduce((n, f) => n + f.amount, 0);
  const feePaid = fees.reduce((n, f) => n + f.paidAmount, 0);

  res.json({
    success: true,
    data: {
      attendance: { ...attendance, threshold: setting.attendanceThreshold },
      pendingAssignments,
      fees: { total: feeTotal, paid: feePaid, due: feeTotal - feePaid },
      unreadNotifications: unread,
      todayClasses,
      events,
      notices,
      subjects: subjects.length,
    },
  });
});

// ---------------- Attendance ----------------
export const attendance = asyncHandler(async (req, res) => {
  const subjects = await mySubjects(req.student);
  const setting = await Setting.get();
  const docs = await Attendance.find({ subject: { $in: subjects.map((s) => s._id) } }).sort('-date').lean();

  const bySubject = subjects.map((s) => {
    const own = docs.filter((d) => String(d.subject) === String(s._id));
    return {
      subject: { _id: s._id, name: s.name, code: s.code, faculty: s.faculty?.user?.name },
      ...studentStats(own, req.student._id),
    };
  });

  const recent = [];
  for (const d of docs) {
    const rec = d.records.find((r) => String(r.student) === String(req.student._id));
    if (!rec) continue;
    const subject = subjects.find((s) => String(s._id) === String(d.subject));
    recent.push({ date: d.date, subject: subject?.name, status: rec.status });
    if (recent.length >= 40) break;
  }

  res.json({
    success: true,
    threshold: setting.attendanceThreshold,
    overall: studentStats(docs, req.student._id),
    bySubject,
    recent,
  });
});

// ---------------- Materials ----------------
export const materials = asyncHandler(async (req, res) => {
  const filter = { course: req.student.course, semester: req.student.semester };
  if (req.query.subject) filter.subject = req.query.subject;
  const data = await Material.find(filter).populate('subject', 'name code').populate('uploadedBy', 'name').sort('-createdAt');
  res.json({ success: true, data });
});

export const subjects = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await mySubjects(req.student) });
});

// ---------------- Fees ----------------
export const fees = asyncHandler(async (req, res) => {
  const data = await Fee.find({ student: req.student._id }).sort('dueDate');
  const total = data.reduce((n, f) => n + f.amount, 0);
  const paid = data.reduce((n, f) => n + f.paidAmount, 0);
  res.json({ success: true, summary: { total, paid, due: total - paid }, data });
});

// ---------------- Timetable / Events / Notices / Marks ----------------
export const timetable = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await classTimetable(req.student) });
});

export const events = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await Event.find().sort('date') });
});

export const notices = asyncHandler(async (req, res) => {
  const data = await Notice.find(noticeFilter(req.student)).populate('course', 'code').sort('-createdAt').limit(60);
  res.json({ success: true, data });
});

export const marks = asyncHandler(async (req, res) => {
  const data = await Marks.find({ student: req.student._id }).populate('subject', 'name code').sort('subject examType');
  res.json({ success: true, data });
});
