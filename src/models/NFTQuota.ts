import mongoose, { Schema, Document } from 'mongoose';

export enum NFTType {
  FOUNDER = 'FOUNDER',
  INVESTOR = 'INVESTOR'
}

export interface INFTQuota extends Document {
  userId: mongoose.Types.ObjectId;
  year: number;
  usedCount: number;
  type: NFTType;
  createdAt: Date;
  updatedAt: Date;
}

const NFTQuotaSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  year: { type: Number, required: true },
  usedCount: { type: Number, default: 0 },
  type: { type: String, enum: Object.values(NFTType), required: true }
}, { timestamps: true });

NFTQuotaSchema.index({ userId: 1, year: 1 }, { unique: true });

export default mongoose.model<INFTQuota>('NFTQuota', NFTQuotaSchema);
