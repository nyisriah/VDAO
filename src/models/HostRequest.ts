import mongoose, { Schema, Document } from 'mongoose';

export enum HostRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface IHostRequest extends Document {
  userId: mongoose.Types.ObjectId;
  reason: string;
  status: HostRequestStatus;
  adminNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const HostRequestSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: Object.values(HostRequestStatus), default: HostRequestStatus.PENDING },
  adminNote: { type: String }
}, { timestamps: true });

export default mongoose.model<IHostRequest>('HostRequest', HostRequestSchema);
