import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    rollNo: { type: String, required: [true, 'Roll number is required'], unique: true, uppercase: true, trim: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: [true, 'Course is required'] },
    semester: { type: Number, required: [true, 'Semester is required'], min: 1, max: 12 },
    section: { type: String, default: 'A', uppercase: true, trim: true },
    gender: { type: String, enum: ['male', 'female', 'other'] },
    dob: Date,
    guardianName: String,
    guardianPhone: String,
    address: String,
    admissionYear: Number,
  },
  { timestamps: true }
);

studentSchema.index({ course: 1, semester: 1 });

export default mongoose.model('Student', studentSchema);
