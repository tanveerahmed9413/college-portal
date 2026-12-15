import mongoose from 'mongoose';

const STATUSES = ['present', 'absent', 'late', 'leave'];

const correctionSchema = new mongoose.Schema(
  {
    attendance: { type: mongoose.Schema.Types.ObjectId, ref: 'Attendance', required: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    date: { type: String, required: true },
    currentStatus: { type: String, enum: STATUSES },
    requestedStatus: { type: String, enum: STATUSES, required: true },
    reason: { type: String, required: [true, 'Reason is required'], trim: true },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewNote: String,
  },
  { timestamps: true }
);

export default mongoose.model('AttendanceCorrection', correctionSchema);
