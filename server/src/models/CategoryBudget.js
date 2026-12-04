import mongoose from "mongoose";

const categoryBudgetSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  categoryName: { type: String, required: true, trim: true, maxlength: 50 },
  monthlyCap: { type: Number, required: true, min: 0.01 },
  colorTag: { type: String, default: "#64748b", match: /^#[0-9a-fA-F]{6}$/ }
}, { timestamps: true });

categoryBudgetSchema.index({ userId: 1, categoryName: 1 }, { unique: true });
export default mongoose.model("CategoryBudget", categoryBudgetSchema);
