import Assignment from '../../models/Assignment.js';
import Material from '../../models/Material.js';
import Marks, { EXAM_TYPES } from '../../models/Marks.js';
import Student from '../../models/Student.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { httpError } from '../../utils/httpError.js';
import { ownSubject } from '../../utils/ownership.js';
import { notifyUsers } from '../../utils/notify.js';
import { saveFile } from '../../services/storage.service.js';

const classUserIds = async (subject) =>
  (await Student.find({ course: subject.course, semester: subject.semester }).select('user')).map((s) => s.user);

// ---------------- Assignments ----------------

export const createAssignment = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    subject: subjectId,
    dueDate,
    maxMarks,
  } = req.body;

  const subject = await ownSubject(req, subjectId);

  // Upload assignment file to ImageKit
const uploadedFile = req.file
  ? await saveFile(req.file)
  : null;

  const assignment = await Assignment.create({
    title,
    description,
    subject: subject._id,
    course: subject.course,
    semester: subject.semester,
    dueDate,
    maxMarks: Number(maxMarks) || 10,
    fileUrl: uploadedFile,
    fileName: req.file?.originalname || '',
    createdBy: req.user._id,
  });

  await notifyUsers(await classUserIds(subject), {
    title: `New assignment: ${title}`,
    message: `${subject.name} - due ${String(dueDate).slice(0, 10)}`,
    type: 'assignment',
  });

  res.status(201).json({
    success: true,
    message: 'Assignment published',
    data: assignment,
  });
});

export const listAssignments = asyncHandler(async (req, res) => {
  const filter = { createdBy: req.user._id };
  if (req.query.subject) filter.subject = req.query.subject;
  const docs = await Assignment.find(filter).populate('subject', 'name code').sort('-createdAt').lean();
  const data = docs.map(({ submissions, ...a }) => ({
    ...a,
    submittedCount: submissions.length,
    gradedCount: submissions.filter((s) => s.status === 'graded').length,
  }));
  res.json({ success: true, data });
});

export const getAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findOne({ _id: req.params.id, createdBy: req.user._id })
    .populate('subject', 'name code')
    .populate({ path: 'submissions.student', select: 'rollNo user', populate: { path: 'user', select: 'name email' } })
    .lean();
  if (!assignment) throw httpError(404, 'Assignment not found');

  const students = await Student.find({ course: assignment.course, semester: assignment.semester })
    .populate('user', 'name')
    .sort('rollNo')
    .lean();
  const submitted = new Set(assignment.submissions.map((s) => String(s.student?._id)));
  const notSubmitted = students.filter((s) => !submitted.has(String(s._id))).map((s) => ({ _id: s._id, rollNo: s.rollNo, name: s.user?.name }));
  res.json({ success: true, data: assignment, notSubmitted });
});

export const gradeSubmission = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findOne({ _id: req.params.id, createdBy: req.user._id });
  if (!assignment) throw httpError(404, 'Assignment not found');

  const { submissionId, marks, feedback } = req.body;
  const sub = assignment.submissions.id(submissionId);
  if (!sub) throw httpError(404, 'Submission not found');

  const value = Number(marks);
  if (Number.isNaN(value) || value < 0 || value > assignment.maxMarks) {
    throw httpError(400, `Marks must be between 0 and ${assignment.maxMarks}`);
  }
  sub.marks = value;
  sub.feedback = feedback;
  sub.status = 'graded';
  sub.gradedAt = new Date();
  await assignment.save();

  const student = await Student.findById(sub.student).select('user');
  if (student) {
    await notifyUsers([student.user], {
      title: 'Assignment graded',
      message: `${assignment.title}: ${value}/${assignment.maxMarks}`,
      type: 'assignment',
    });
  }
  res.json({ success: true, message: 'Grade saved' });
});

export const deleteAssignment = asyncHandler(async (req, res) => {
  const result = await Assignment.deleteOne({ _id: req.params.id, createdBy: req.user._id });
  if (!result.deletedCount) throw httpError(404, 'Assignment not found');
  res.json({ success: true, message: 'Assignment deleted' });
});

// ---------------- Study materials ----------------

export const createMaterial = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    subject: subjectId,
    link,
  } = req.body;

  const subject = await ownSubject(req, subjectId);

  if (!req.file && !link) {
    throw httpError(400, 'Upload a file or add a link');
  }

  // Upload study material to ImageKit
  const uploadedFile = req.file
    ? await saveFile(req.file)
    : null;

  const material = await Material.create({
    title,
    description,
    link,
    subject: subject._id,
    course: subject.course,
    semester: subject.semester,
    fileUrl: uploadedFile,
    fileName: req.file?.originalname || '',
    uploadedBy: req.user._id,
  });

  await notifyUsers(await classUserIds(subject), {
    title: `New study material: ${title}`,
    message: subject.name,
    type: 'info',
  });

  res.status(201).json({
    success: true,
    message: 'Material uploaded',
    data: material,
  });
});


export const listMaterials = asyncHandler(async (req, res) => {
  const data = await Material.find({ uploadedBy: req.user._id }).populate('subject', 'name code').sort('-createdAt');
  res.json({ success: true, data });
});

export const deleteMaterial = asyncHandler(async (req, res) => {
  const result = await Material.deleteOne({ _id: req.params.id, uploadedBy: req.user._id });
  if (!result.deletedCount) throw httpError(404, 'Material not found');
  res.json({ success: true, message: 'Material deleted' });
});

// ---------------- Internal marks ----------------
export const getMarks = asyncHandler(async (req, res) => {
  const subject = await ownSubject(req, req.query.subject);
  const { examType } = req.query;
  if (!EXAM_TYPES.includes(examType)) throw httpError(400, `examType must be one of ${EXAM_TYPES.join(', ')}`);

  const [students, marks] = await Promise.all([
    Student.find({ course: subject.course, semester: subject.semester }).populate('user', 'name').sort('rollNo').lean(),
    Marks.find({ subject: subject._id, examType }).lean(),
  ]);
  const byStudent = new Map(marks.map((m) => [String(m.student), m]));
  const data = students.map((s) => ({
    student: s._id,
    rollNo: s.rollNo,
    name: s.user?.name,
    marks: byStudent.get(String(s._id))?.marks ?? null,
  }));
  res.json({ success: true, maxMarks: marks[0]?.maxMarks ?? null, data });
});

export const saveMarks = asyncHandler(async (req, res) => {
  const { subject: subjectId, examType, maxMarks, entries } = req.body;
  const subject = await ownSubject(req, subjectId);
  if (!EXAM_TYPES.includes(examType)) throw httpError(400, 'Invalid exam type');
  const max = Number(maxMarks);
  if (!max || max < 1) throw httpError(400, 'Enter valid maximum marks');
  if (!Array.isArray(entries)) throw httpError(400, 'Marks entries are required');

  const classIds = new Set(
    (await Student.find({ course: subject.course, semester: subject.semester }).select('_id')).map((s) => String(s._id))
  );
  const ops = [];
  for (const e of entries) {
    if (e.marks === '' || e.marks === null || e.marks === undefined) continue;
    const value = Number(e.marks);
    if (!classIds.has(String(e.student))) continue;
    if (Number.isNaN(value) || value < 0 || value > max) {
      throw httpError(400, `Marks must be between 0 and ${max} (check roll number entries)`);
    }
    ops.push({
      updateOne: {
        filter: { student: e.student, subject: subject._id, examType },
        update: { $set: { marks: value, maxMarks: max, uploadedBy: req.user._id } },
        upsert: true,
      },
    });
  }
  if (!ops.length) throw httpError(400, 'Enter marks for at least one student');
  await Marks.bulkWrite(ops);
  res.json({ success: true, message: `Marks saved for ${ops.length} students` });
});
