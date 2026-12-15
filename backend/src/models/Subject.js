import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Subject name is required'], trim: true },
    code: { type: String, required: [true, 'Subject code is required'], unique: true, uppercase: true, trim: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: [true, 'Course is required'] },
    semester: { type: Number, required: [true, 'Semester is required'], min: 1, max: 12 },
    credits: { type: Number, default: 4 },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' },
  },
  { timestamps: true }
);

subjectSchema.index({ course: 1, semester: 1 });

export default mongoose.model('Subject', subjectSchema);
