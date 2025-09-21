import mongoose, { Schema, Document } from "mongoose";
export interface IArticle extends Document {
  title: string;
  content: string;
  author: string;
  summary?: string | null;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}
const ArticleSchema = new Schema<IArticle>({
  title: { type: String, required: true, trim: true },
  content: { type: String, required: true },
  author: { type: String, required: true },
  summary: { type: String, default: null },
  tags: { type: [String], default: [] }
}, { timestamps: true });
export default mongoose.model<IArticle>("Article", ArticleSchema);