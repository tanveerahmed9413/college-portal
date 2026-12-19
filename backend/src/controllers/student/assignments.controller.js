
import Assignment from '../../models/Assignment.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { httpError } from '../../utils/httpError.js';
import { saveFile } from '../../services/storage.service.js';

// Get student assignments
export const list = asyncHandler(async (req, res) => {
  const docs = await Assignment.find({
    course: req.student.course,
    semester: req.student.semester,
  })
    .populate('subject', 'name code')
    .sort('-dueDate')
    .lean();

  const data = docs.map(({ submissions = [], ...a }) => {
    const mine =
      submissions.find(
        (s) => String(s.student) === String(req.student._id)
      ) || null;

    return { ...a, submission: mine };
  });

  res.json({ success: true, data });
});

// Submit / Resubmit assignment
export const submit = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findOne({
    _id: req.params.id,
    course: req.student.course,
    semester: req.student.semester,
  });

  if (!assignment) {
    throw httpError(404, 'Assignment not found');
  }

  if (!req.file && !(req.body.text || '').trim()) {
    throw httpError(400, 'Attach a file or write your answer');
  }

  const late = new Date() > new Date(assignment.dueDate);

  const existing = assignment.submissions.find(
    (s) => String(s.student) === String(req.student._id)
  );

  if (existing && existing.status === 'graded') {
    throw httpError(
      409,
      'This assignment is already graded. You cannot resubmit.'
    );
  }

  // Upload file to ImageKit before saving submission
  let uploadedFile = null;

  if (req.file) {
    uploadedFile = await saveFile(req.file);
  }

  if (existing) {
    existing.text = req.body.text || '';

    if (uploadedFile) {
      existing.fileUrl = uploadedFile;
      existing.fileName = req.file.originalname;
    }

    existing.submittedAt = new Date();
    existing.status = late ? 'late' : 'submitted';

  } else {
    assignment.submissions.push({
      student: req.student._id,
      text: req.body.text || '',
      fileUrl: uploadedFile,
      fileName: req.file?.originalname || '',
      status: late ? 'late' : 'submitted',
    });
  }

  await assignment.save();

  res.json({
    success: true,
    message: late
      ? 'Submitted (marked as late)'
      : 'Assignment submitted',
  });
});
