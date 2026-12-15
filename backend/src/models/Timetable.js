import mongoose from 'mongoose';

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const timetableSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: [true, 'Course is required'] },
    semester: { type: Number, required: [true, 'Semester is required'] },
    section: { type: String, default: 'A', uppercase: true },
    day: { type: String, enum: DAYS, required: [true, 'Day is required'] },
    startTime: { type: String, required: true, match: [TIME, 'Start time must be HH:MM'] },
    endTime: { type: String, required: true, match: [TIME, 'End time must be HH:MM'] },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: [true, 'Subject is required'] },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' },
    room: String,
  },
  { timestamps: true }
);

timetableSchema.index({ course: 1, semester: 1, day: 1 });

export default mongoose.model('Timetable', timetableSchema);
