import mongoose, { Schema, Document } from 'mongoose';

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED'
}

export interface IPayment extends Document {
  bookingId: mongoose.Types.ObjectId;
  amount: number;
  method: string;
  externalId: string; // Xendit Invoice ID or TON Transaction Hash
  idempotencyKey?: string;
  status: PaymentStatus;
  details: any;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema: Schema = new Schema({
  bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
  amount: { type: Number, required: true },
  method: { type: String, required: true },
  externalId: { type: String, required: true, unique: true },
  idempotencyKey: { type: String, unique: true, sparse: true },
  status: { type: String, enum: Object.values(PaymentStatus), default: PaymentStatus.PENDING },
  details: { type: Schema.Types.Mixed }
}, { timestamps: true });

PaymentSchema.index({ externalId: 1 });
PaymentSchema.index({ bookingId: 1 });

export default mongoose.model<IPayment>('Payment', PaymentSchema);
