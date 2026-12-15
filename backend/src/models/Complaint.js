import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    type: { type: String, enum: ['complaint', 'feedback', 'query'], default: 'complaint' },
    category: { type: String, default: 'general' },
    subject: { type: String, required: [true, 'Subject is required'], trim: true },
    message: { type: String, required: [true, 'Message is required'] },
    targetRole: { type: String, enum: ['admin', 'faculty'], default: 'admin' },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' },
    status: { type: String, enum: ['open', 'in_progress', 'resolved'], default: 'open' },
    reply: String,
    repliedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    repliedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model('Complaint', complaintSchema);
