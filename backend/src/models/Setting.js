import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'app', unique: true },
    collegeName: { type: String, default: 'EduNexus College' },
    academicYear: { type: String, default: '2026-27' },
    attendanceThreshold: { type: Number, default: 75, min: 0, max: 100 },
    contactEmail: { type: String, default: 'office@college.edu' },
    contactPhone: String,
    address: String,
    allowFacultyNotices: { type: Boolean, default: true },
  },
  { timestamps: true }
);

settingSchema.statics.get = async function () {
  return (await this.findOne({ key: 'app' })) || (await this.create({ key: 'app' }));
};

export default mongoose.model('Setting', settingSchema);
