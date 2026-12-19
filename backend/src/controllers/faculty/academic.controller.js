import Faculty from '../../models/Faculty.js';
import Subject from '../../models/Subject.js';
import Student from '../../models/Student.js';
import Attendance from '../../models/Attendance.js';
import AttendanceCorrection from '../../models/AttendanceCorrection.js';
import Assignment from '../../models/Assignment.js';
import Marks from '../../models/Marks.js';
import Timetable from '../../models/Timetable.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { ownSubject } from '../../utils/ownership.js';
import { studentStats } from '../../utils/attendance.js';
import { saveFile } from '../../services/storage.service.js';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const subjectsOf = (facultyId) => Subject.find({ faculty: facultyId }).populate('course', 'name code').sort('semester name').lean();

const timetablePopulate = [
  { path: 'course', select: 'name code' },
  { path: 'subject', select: 'name code' },
  { path: 'faculty', select: 'user', populate: { path: 'user', select: 'name' } },
];

// Faculty profile + assigned subjects + quick stats
export const dashboard = asyncHandler(async (req, res) => {
  const profile = await Faculty.findById(req.faculty._id)
    .populate('user', 'name email phone avatar')
    .populate('department', 'name code')
    .lean();
  const subjects = await subjectsOf(req.faculty._id);
  const subjectIds = subjects.map((s) => s._id);

  const [pendingCorrections, assignments, today] = await Promise.all([
    AttendanceCorrection.countDocuments({ requestedBy: req.user._id, status: 'pending' }),
    Assignment.find({ createdBy: req.user._id }).select('submissions').lean(),
    Timetable.find({ faculty: req.faculty._id, day: DAY_NAMES[new Date().getDay()] })
      .populate(timetablePopulate)
      .sort('startTime'),
  ]);
  const toCheck = assignments.reduce((n, a) => n + a.submissions.filter((s) => s.status !== 'graded').length, 0);

  const classes = new Set(subjects.map((s) => `${s.course?._id}-${s.semester}`));
  let totalStudents = 0;
  for (const key of classes) {
    const [course, semester] = key.split('-');
    totalStudents += await Student.countDocuments({ course, semester: Number(semester) });
  }

  res.json({
    success: true,
    data: {
      profile,
      subjects,
      stats: { subjects: subjectIds.length, totalStudents, pendingCorrections, toCheck, todayClasses: today.length },
      today,
    },
  });
});


export const updateProfile = asyncHandler(async (req, res) => {
  const { phone, qualification, designation } = req.body;

  // Update user phone
  if (phone !== undefined) {
    req.user.phone = phone;
    await req.user.save();
  }

  // Update faculty details
  if (qualification !== undefined) {
    req.faculty.qualification = qualification;
  }

  if (designation !== undefined) {
    req.faculty.designation = designation;
  }

  // Upload profile photo to ImageKit
  if (req.file) {
    const avatarUrl = await saveFile(req.file);

    req.user.avatar = avatarUrl;
    await req.user.save();
  }

  await req.faculty.save();

  res.json({
    success: true,
    message: 'Faculty profile updated successfully',
    data: {
      avatar: req.user.avatar,
      phone: req.user.phone,
      qualification: req.faculty.qualification,
      designation: req.faculty.designation,
    },
  });
});


export const mySubjects = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await subjectsOf(req.faculty._id) });
});

// Class-wise student list (subject ke course + semester ke students)
export const classStudents = asyncHandler(async (req, res) => {
  const subject = await ownSubject(req, req.query.subject);
  const [students, docs] = await Promise.all([
    Student.find({ course: subject.course, semester: subject.semester }).populate('user', 'name email phone').sort('rollNo').lean(),
    Attendance.find({ subject: subject._id }).select('records').lean(),
  ]);
  const data = students.map((s) => ({ ...s, attendance: studentStats(docs, s._id) }));
  res.json({ success: true, count: data.length, data });
});

export const timetable = asyncHandler(async (req, res) => {
  const data = await Timetable.find({ faculty: req.faculty._id }).populate(timetablePopulate).sort('day startTime');
  res.json({ success: true, data });
});

// Student performance = attendance + internal marks + assignments
export const performance = asyncHandler(async (req, res) => {
  const subject = await ownSubject(req, req.query.subject);
  const [students, attendanceDocs, marks, assignments] = await Promise.all([
    Student.find({ course: subject.course, semester: subject.semester }).populate('user', 'name').sort('rollNo').lean(),
    Attendance.find({ subject: subject._id }).select('records').lean(),
    Marks.find({ subject: subject._id }).lean(),
    Assignment.find({ subject: subject._id }).select('maxMarks submissions').lean(),
  ]);

  const data = students.map((s) => {
    const att = studentStats(attendanceDocs, s._id);

    const myMarks = marks.filter((m) => String(m.student) === String(s._id));
    const internalPct = myMarks.length
      ? Math.round((myMarks.reduce((sum, m) => sum + (m.marks / m.maxMarks) * 100, 0) / myMarks.length) * 10) / 10
      : null;

    const graded = [];
    assignments.forEach((a) => {
      const sub = a.submissions.find((x) => String(x.student) === String(s._id) && x.status === 'graded');
      if (sub) graded.push((sub.marks / a.maxMarks) * 100);
    });
    const assignmentPct = graded.length ? Math.round((graded.reduce((a, b) => a + b, 0) / graded.length) * 10) / 10 : null;

    // Weighted overall (jo components available hain unhi par normalize)
    const parts = [
      { v: att.total ? att.percentage : null, w: 0.2 },
      { v: internalPct, w: 0.5 },
      { v: assignmentPct, w: 0.3 },
    ].filter((p) => p.v !== null);
    const weight = parts.reduce((sum, p) => sum + p.w, 0);
    const overall = weight ? Math.round((parts.reduce((sum, p) => sum + p.v * p.w, 0) / weight) * 10) / 10 : null;

    let level = 'no-data';
    if (overall !== null) level = overall >= 75 ? 'excellent' : overall >= 60 ? 'good' : overall >= 40 ? 'average' : 'at-risk';

    return {
      _id: s._id,
      rollNo: s.rollNo,
      name: s.user?.name,
      attendance: att.total ? att.percentage : null,
      internal: internalPct,
      assignments: assignmentPct,
      overall,
      level,
    };
  });

  const scored = data.filter((d) => d.overall !== null);
  const summary = {
    students: data.length,
    classAverage: scored.length
      ? Math.round((scored.reduce((n, d) => n + d.overall, 0) / scored.length) * 100) / 100
      : null,
    atRisk: data.filter((d) => d.level === 'at-risk').length,
    topper: scored.sort((a, b) => b.overall - a.overall)[0]?.name || null,
  };
  res.json({ success: true, summary, data });
});
