import mongoose from 'mongoose';

export const EXAM_TYPES = ['internal1', 'internal2', 'practical', 'viva'];

const marksSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    examType: { type: String, enum: EXAM_TYPES, required: true },
    marks: { type: Number, required: true, min: 0 },
    maxMarks: { type: Number, required: true, min: 1 },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

marksSchema.index({ student: 1, subject: 1, examType: 1 }, { unique: true });

export default mongoose.model('Marks', marksSchema);
