import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  amount: { type: Number, required: true, min: 1 },
  mode: { type: String, enum: ['cash', 'upi', 'card', 'netbanking', 'cheque'], default: 'cash' },
  receiptNo: String,
  note: String,
  date: { type: Date, default: Date.now },
});

const feeSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: [true, 'Student is required'] },
    title: { type: String, required: [true, 'Fee title is required'], trim: true },
    amount: { type: Number, required: [true, 'Amount is required'], min: 1 },
    dueDate: { type: Date, required: [true, 'Due date is required'] },
    paidAmount: { type: Number, default: 0 },
    status: { type: String, enum: ['pending', 'partial', 'paid'], default: 'pending' },
    payments: [paymentSchema],
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

feeSchema.virtual('due').get(function () {
  return Math.max(this.amount - this.paidAmount, 0);
});

feeSchema.pre('save', function (next) {
  this.paidAmount = this.payments.reduce((sum, p) => sum + p.amount, 0);
  if (this.paidAmount >= this.amount) this.status = 'paid';
  else if (this.paidAmount > 0) this.status = 'partial';
  else this.status = 'pending';
  next();
});

export default mongoose.model('Fee', feeSchema);
