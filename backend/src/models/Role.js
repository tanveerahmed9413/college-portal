import mongoose from 'mongoose';

const roleSchema = new mongoose.Schema(
  {
    name: { type: String, enum: ['admin', 'faculty', 'student'], required: true, unique: true },
    permissions: [String],
    locked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Role', roleSchema);
