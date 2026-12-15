import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Course name is required'], trim: true },
    code: { type: String, required: [true, 'Course code is required'], unique: true, uppercase: true, trim: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: [true, 'Department is required'] },
    durationYears: { type: Number, default: 3, min: 1, max: 6 },
    totalSemesters: { type: Number, default: 6, min: 1, max: 12 },
    description: String,
  },
  { timestamps: true }
);

export default mongoose.model('Course', courseSchema);
