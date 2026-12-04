import { Router } from "express";
import mongoose from "mongoose";
import CategoryBudget from "../models/CategoryBudget.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

const router = Router();

router.get("/summary", async (req, res) => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const [user, totals] = await Promise.all([
    User.findById(req.userId),
    Transaction.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.userId), date: { $gte: start, $lt: end } } },
      { $group: { _id: null, spent: { $sum: "$amount" }, count: { $sum: 1 } } }
    ])
  ]);
  const spent = totals[0]?.spent || 0;
  const budget = user?.monthlyBudgetLimit || 0;
  res.json({ month: now.toISOString().slice(0, 7), budget, spent, remaining: budget - spent, transactionCount: totals[0]?.count || 0 });
});

router.put("/monthly-limit", async (req, res) => {
  const amount = Number(req.body.monthlyBudgetLimit);
  if (!Number.isFinite(amount) || amount < 0) return res.status(400).json({ message: "Monthly limit must be zero or greater." });
  const user = await User.findByIdAndUpdate(req.userId, { monthlyBudgetLimit: amount }, { new: true });
  res.json({ monthlyBudgetLimit: user.monthlyBudgetLimit });
});

router.get("/categories", async (req, res) => {
  const budgets = await CategoryBudget.find({ userId: req.userId }).sort({ categoryName: 1 });
  res.json({ budgets });
});

router.post("/categories", async (req, res) => {
  const { categoryName, monthlyCap, colorTag } = req.body;
  const cap = Number(monthlyCap);
  if (!categoryName?.trim() || !Number.isFinite(cap) || cap <= 0) {
    return res.status(400).json({ message: "Category and a positive monthly cap are required." });
  }
  const budget = await CategoryBudget.findOneAndUpdate(
    { userId: req.userId, categoryName: categoryName.trim() },
    { monthlyCap: cap, ...(colorTag ? { colorTag } : {}) },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  res.status(200).json({ budget });
});

router.delete("/categories/:id", async (req, res) => {
  const budget = await CategoryBudget.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!budget) return res.status(404).json({ message: "Category budget not found." });
  res.json({ message: "Category budget deleted." });
});

export default router;
