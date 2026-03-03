import mongoose, { Schema, Document } from 'mongoose';

export interface IBlogTag extends Document {
  name: string;
  slug: string;
}

const BlogTagSchema: Schema = new Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true, index: true }
}, { timestamps: true });

export default mongoose.model<IBlogTag>('BlogTag', BlogTagSchema);
