import Student from '../../models/Student.js';
import Faculty from '../../models/Faculty.js';
import Department from '../../models/Department.js';
import Course from '../../models/Course.js';
import Fee from '../../models/Fee.js';
import Attendance from '../../models/Attendance.js';
import AttendanceCorrection from '../../models/AttendanceCorrection.js';
import Complaint from '../../models/Complaint.js';
import Notice from '../../models/Notice.js';
import AuditLog from '../../models/AuditLog.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { pct, todayStr } from '../../utils/attendance.js';

export const studentsByCourse = () =>
  Student.aggregate([
    { $group: { _id: '$course', count: { $sum: 1 } } },
    { $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'c' } },
    { $unwind: '$c' },
    { $project: { _id: 0, name: '$c.code', count: 1 } },
    { $sort: { name: 1 } },
  ]);

export const monthlyCollection = async (months = 6) => {
  const rows = await Fee.aggregate([
    { $unwind: '$payments' },
    { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$payments.date' } }, amount: { $sum: '$payments.amount' } } },
    { $sort: { _id: -1 } },
    { $limit: months },
  ]);
  return rows.reverse().map((r) => ({ month: r._id, amount: r.amount }));
};

export const getDashboard = asyncHandler(async (req, res) => {
  const [students, faculty, departments, courses, feeAgg, pendingCorrections, openComplaints, todayDocs, logs, notices, byCourse, monthly] =
    await Promise.all([
      Student.countDocuments(),
      Faculty.countDocuments(),
      Department.countDocuments(),
      Course.countDocuments(),
      Fee.aggregate([{ $group: { _id: null, total: { $sum: '$amount' }, collected: { $sum: '$paidAmount' } } }]),
      AttendanceCorrection.countDocuments({ status: 'pending' }),
      Complaint.countDocuments({ targetRole: 'admin', status: { $ne: 'resolved' } }),
      Attendance.find({ date: todayStr() }).select('records').lean(),
      AuditLog.find().sort('-createdAt').limit(6).lean(),
      Notice.find().sort('-createdAt').limit(4).lean(),
      studentsByCourse(),
      monthlyCollection(6),
    ]);

  let counted = 0;
  let present = 0;
  todayDocs.forEach((d) =>
    d.records.forEach((r) => {
      if (r.status === 'leave') return;
      counted++;
      if (r.status !== 'absent') present++;
    })
  );

  const fees = feeAgg[0] || { total: 0, collected: 0 };
  res.json({
    success: true,
    data: {
      counts: { students, faculty, departments, courses, pendingCorrections, openComplaints },
      fees: { total: fees.total, collected: fees.collected, pending: fees.total - fees.collected },
      todayAttendance: { sheets: todayDocs.length, percentage: pct(present, counted) },
      studentsByCourse: byCourse,
      monthlyCollection: monthly,
      recentActivity: logs,
      recentNotices: notices,
    },
  });
});
