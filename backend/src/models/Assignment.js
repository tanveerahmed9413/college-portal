import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    text: String,
    fileUrl: String,
    fileName: String,
    submittedAt: { type: Date, default: Date.now },
    status: { type: String, enum: ['submitted', 'late', 'graded'], default: 'submitted' },
    marks: Number,
    feedback: String,
    gradedAt: Date,
  },
  { _id: true }
);

const assignmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true },
    description: String,
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    semester: { type: Number, required: true },
    dueDate: { type: Date, required: [true, 'Due date is required'] },
    maxMarks: { type: Number, default: 10, min: 1 },
    fileUrl: String,
    fileName: String,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    submissions: [submissionSchema],
  },
  { timestamps: true }
);

assignmentSchema.index({ course: 1, semester: 1 });

export default mongoose.model('Assignment', assignmentSchema);
