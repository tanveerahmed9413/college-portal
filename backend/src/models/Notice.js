import mongoose from 'mongoose';

const noticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true },
    body: { type: String, required: [true, 'Notice text is required'] },
    audience: { type: String, enum: ['all', 'students', 'faculty'], default: 'all' },
    priority: { type: String, enum: ['normal', 'important', 'urgent'], default: 'normal' },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdByName: String,
    createdByRole: { type: String, enum: ['admin', 'faculty'], default: 'admin' },
  },
  { timestamps: true }
);

export default mongoose.model('Notice', noticeSchema);
