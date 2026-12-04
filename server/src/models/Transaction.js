import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  amount: { type: Number, required: true, min: 0.01 },
  category: { type: String, required: true, trim: true, maxlength: 50 },
  date: { type: Date, required: true },
  notes: { type: String, trim: true, maxlength: 500, default: "" }
}, { timestamps: true });

transactionSchema.index({ userId: 1, date: -1 });
export default mongoose.model("Transaction", transactionSchema);
