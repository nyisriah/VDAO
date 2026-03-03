import mongoose, { Schema, Document } from 'mongoose';

export interface IBlogCategory extends Document {
  name: string;
  slug: string;
  description: string;
}

const BlogCategorySchema: Schema = new Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true, index: true },
  description: { type: String }
}, { timestamps: true });

export default mongoose.model<IBlogCategory>('BlogCategory', BlogCategorySchema);
