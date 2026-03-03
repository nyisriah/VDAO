import mongoose, { Schema, Document } from 'mongoose';

export interface IBlogPost extends Document {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  featuredImage: string;
  categoryId: mongoose.Types.ObjectId;
  tags: mongoose.Types.ObjectId[];
  authorId: mongoose.Types.ObjectId;
  status: 'DRAFT' | 'PUBLISHED';
  metaTitle: string;
  metaDescription: string;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const BlogPostSchema: Schema = new Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true, index: true },
  content: { type: String, required: true },
  excerpt: { type: String },
  featuredImage: { type: String },
  categoryId: { type: Schema.Types.ObjectId, ref: 'BlogCategory' },
  tags: [{ type: Schema.Types.ObjectId, ref: 'BlogTag' }],
  authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['DRAFT', 'PUBLISHED'], default: 'DRAFT', index: true },
  metaTitle: { type: String },
  metaDescription: { type: String },
  publishedAt: { type: Date, index: true }
}, { timestamps: true });

export default mongoose.model<IBlogPost>('BlogPost', BlogPostSchema);
