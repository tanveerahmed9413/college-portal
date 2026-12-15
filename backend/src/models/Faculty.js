import mongoose from 'mongoose';

const facultySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    employeeId: { type: String, required: [true, 'Employee ID is required'], unique: true, uppercase: true, trim: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: [true, 'Department is required'] },
    designation: { type: String, default: 'Assistant Professor' },
    qualification: String,
    experienceYears: Number,
    joiningDate: Date,
  },
  { timestamps: true }
);

export default mongoose.model('Faculty', facultySchema);
