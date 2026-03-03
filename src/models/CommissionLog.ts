import mongoose, { Schema, Document } from 'mongoose';

export interface ICommissionLog extends Document {
  bookingId: mongoose.Types.ObjectId;
  amount: number;
  percentage: number;
  createdAt: Date;
}

const CommissionLogSchema: Schema = new Schema({
  bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
  amount: { type: Number, required: true },
  percentage: { type: Number, required: true }
}, { timestamps: true });

export default mongoose.model<ICommissionLog>('CommissionLog', CommissionLogSchema);
