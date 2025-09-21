import mongoose, { Schema, Document } from "mongoose";
export interface IInteraction extends Document {
  userId: mongoose.Types.ObjectId;
  articleId: mongoose.Types.ObjectId;
  interactionType: "view" | "like" | string;
  createdAt: Date;
}
const InteractionSchema = new Schema<IInteraction>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  articleId: { type: Schema.Types.ObjectId, ref: "Article", required: true, index: true },
  interactionType: { type: String, required: true }
}, { timestamps: true });
export default mongoose.model<IInteraction>("Interaction", InteractionSchema);