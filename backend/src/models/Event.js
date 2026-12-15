import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Event title is required'], trim: true },
    description: String,
    date: { type: Date, required: [true, 'Event date is required'] },
    venue: String,
    category: { type: String, enum: ['academic', 'cultural', 'sports', 'holiday', 'exam', 'other'], default: 'other' },
  },
  { timestamps: true }
);

export default mongoose.model('Event', eventSchema);
