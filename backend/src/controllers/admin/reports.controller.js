import Student from '../../models/Student.js';
import Faculty from '../../models/Faculty.js';
import Fee from '../../models/Fee.js';
import Attendance from '../../models/Attendance.js';
import Marks from '../../models/Marks.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { httpError } from '../../utils/httpError.js';
import { toCSV, sendCSV } from '../../utils/csv.js';
import { studentStats } from '../../utils/attendance.js';
import { studentsByCourse, monthlyCollection } from './dashboard.controller.js';

export const overview = asyncHandler(async (req, res) => {
  const [byCourse, monthly, feeStatus, attendanceBySubject, performanceBySubject] = await Promise.all([
    studentsByCourse(),
    monthlyCollection(12),
    Fee.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$amount' }, paid: { $sum: '$paidAmount' } } },
    ]),
    Attendance.aggregate([
      { $unwind: '$records' },
      { $match: { 'records.status': { $ne: 'leave' } } },
      {
        $group: {
          _id: '$subject',
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $in: ['$records.status', ['present', 'late']] }, 1, 0] } },
        },
      },
      { $lookup: { from: 'subjects', localField: '_id', foreignField: '_id', as: 's' } },
      { $unwind: '$s' },
      {
        $project: {
          _id: 0,
          name: '$s.code',
          subject: '$s.name',
          percentage: { $round: [{ $multiply: [{ $divide: ['$present', '$total'] }, 100] }, 1] },
        },
      },
      { $sort: { name: 1 } },
    ]),
    Marks.aggregate([
      { $group: { _id: '$subject', avg: { $avg: { $multiply: [{ $divide: ['$marks', '$maxMarks'] }, 100] } } } },
      { $lookup: { from: 'subjects', localField: '_id', foreignField: '_id', as: 's' } },
      { $unwind: '$s' },
      { $project: { _id: 0, name: '$s.code', subject: '$s.name', average: { $round: ['$avg', 1] } } },
      { $sort: { name: 1 } },
    ]),
  ]);

  const totals = feeStatus.reduce(
    (acc, f) => ({ total: acc.total + f.amount, collected: acc.collected + f.paid }),
    { total: 0, collected: 0 }
  );

  res.json({
    success: true,
    data: {
      studentsByCourse: byCourse,
      monthlyCollection: monthly,
      feeStatus: feeStatus.map((f) => ({ status: f._id, count: f.count })),
      feeTotals: { ...totals, pending: totals.total - totals.collected },
      attendanceBySubject,
      performanceBySubject,
    },
  });
});

export const exportCSV = asyncHandler(async (req, res) => {
  const { type } = req.params;

  if (type === 'students') {
    const rows = await Student.find().populate('user', 'name email phone').populate('course', 'code').sort('rollNo').lean();
    return sendCSV(res, 'students.csv', toCSV(rows, [
      { label: 'Roll No', key: 'rollNo' },
      { label: 'Name', value: (r) => r.user?.name },
      { label: 'Email', value: (r) => r.user?.email },
      { label: 'Phone', value: (r) => r.user?.phone },
      { label: 'Course', value: (r) => r.course?.code },
      { label: 'Semester', key: 'semester' },
      { label: 'Section', key: 'section' },
      { label: 'Guardian', key: 'guardianName' },
    ]));
  }

  if (type === 'faculty') {
    const rows = await Faculty.find().populate('user', 'name email phone').populate('department', 'name').sort('employeeId').lean();
    return sendCSV(res, 'faculty.csv', toCSV(rows, [
      { label: 'Employee ID', key: 'employeeId' },
      { label: 'Name', value: (r) => r.user?.name },
      { label: 'Email', value: (r) => r.user?.email },
      { label: 'Department', value: (r) => r.department?.name },
      { label: 'Designation', key: 'designation' },
      { label: 'Qualification', key: 'qualification' },
    ]));
  }

  if (type === 'fees') {
    const rows = await Fee.find()
      .populate({ path: 'student', select: 'rollNo user', populate: { path: 'user', select: 'name' } })
      .sort('-dueDate')
      .lean();
    return sendCSV(res, 'fees.csv', toCSV(rows, [
      { label: 'Roll No', value: (r) => r.student?.rollNo },
      { label: 'Student', value: (r) => r.student?.user?.name },
      { label: 'Fee', key: 'title' },
      { label: 'Amount', key: 'amount' },
      { label: 'Paid', key: 'paidAmount' },
      { label: 'Due', value: (r) => Math.max(r.amount - r.paidAmount, 0) },
      { label: 'Due Date', key: 'dueDate' },
      { label: 'Status', key: 'status' },
    ]));
  }

  if (type === 'attendance') {
    const [docs, students] = await Promise.all([
      Attendance.find().select('records').lean(),
      Student.find().populate('user', 'name').populate('course', 'code').sort('rollNo').lean(),
    ]);
    const rows = students.map((s) => ({ s, ...studentStats(docs, s._id) }));
    return sendCSV(res, 'attendance-summary.csv', toCSV(rows, [
      { label: 'Roll No', value: (r) => r.s.rollNo },
      { label: 'Name', value: (r) => r.s.user?.name },
      { label: 'Course', value: (r) => r.s.course?.code },
      { label: 'Semester', value: (r) => r.s.semester },
      { label: 'Classes', key: 'total' },
      { label: 'Present', key: 'present' },
      { label: 'Absent', key: 'absent' },
      { label: 'Percentage', key: 'percentage' },
    ]));
  }

  throw httpError(400, 'Unknown export type. Use students, faculty, fees or attendance');
});
