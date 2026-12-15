import Fee from '../../models/Fee.js';
import Student from '../../models/Student.js';
import { crud } from '../../utils/crud.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { httpError } from '../../utils/httpError.js';
import { notifyUsers } from '../../utils/notify.js';

const populate = [
  {
    path: 'student',
    select: 'rollNo user course semester',
    populate: [
      { path: 'user', select: 'name' },
      { path: 'course', select: 'code' },
    ],
  },
];

export const feesController = crud(Fee, {
  populate,
  sort: '-dueDate',
  afterCreate: async (req, fee) => {
    const student = await Student.findById(fee.student).select('user');
    if (student) {
      await notifyUsers([student.user], {
        title: 'New fee added',
        message: `${fee.title}: Rs ${fee.amount}, due ${fee.dueDate.toISOString().slice(0, 10)}`,
        type: 'fee',
      });
    }
  },
});

// Ek course + semester ke saare students ko fee assign
export const bulkAssign = asyncHandler(async (req, res) => {
  const { title, amount, dueDate, course, semester } = req.body;
  if (!title || !amount || !dueDate || !course) throw httpError(400, 'Title, amount, due date and course are required');

  const filter = { course };
  if (semester) filter.semester = Number(semester);
  const students = await Student.find(filter).select('user');
  if (!students.length) throw httpError(404, 'No students found for this course/semester');

  await Fee.insertMany(students.map((s) => ({ student: s._id, title, amount: Number(amount), dueDate })));
  await notifyUsers(students.map((s) => s.user), {
    title: 'New fee added',
    message: `${title}: Rs ${amount}, due ${String(dueDate).slice(0, 10)}`,
    type: 'fee',
  });
  res.status(201).json({ success: true, message: `Fee assigned to ${students.length} students`, count: students.length });
});

export const addPayment = asyncHandler(async (req, res) => {
  const fee = await Fee.findById(req.params.id);
  if (!fee) throw httpError(404, 'Fee not found');

  const amount = Number(req.body.amount);
  if (!amount || amount <= 0) throw httpError(400, 'Enter a valid amount');
  if (amount > fee.amount - fee.paidAmount) throw httpError(400, `Amount exceeds pending balance (Rs ${fee.amount - fee.paidAmount})`);

  fee.payments.push({
    amount,
    mode: req.body.mode || 'cash',
    note: req.body.note,
    receiptNo: `RCPT-${Date.now().toString().slice(-8)}`,
  });
  await fee.save();

  const student = await Student.findById(fee.student).select('user');
  if (student) {
    await notifyUsers([student.user], {
      title: 'Payment received',
      message: `Rs ${amount} received for ${fee.title}.`,
      type: 'fee',
    });
  }
  res.json({ success: true, message: 'Payment recorded', data: await Fee.findById(fee._id).populate(populate) });
});
