import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Department name is required'], trim: true },
    code: { type: String, required: [true, 'Department code is required'], unique: true, uppercase: true, trim: true },
    hod: { type: String, trim: true },
    description: String,
  },
  { timestamps: true }
);

export default mongoose.model('Department', departmentSchema);
