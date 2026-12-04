import { Router } from "express";
import mongoose from "mongoose";
import Transaction from "../models/Transaction.js";

const router = Router();
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function dateRange(query) {
  const range = {};
  if (query.from) {
    const from = new Date(query.from);
    if (Number.isNaN(from.getTime())) return { error: "The start date is invalid." };
    range.$gte = from;
  }
  if (query.to) {
    const to = new Date(query.to);
    if (Number.isNaN(to.getTime())) return { error: "The end date is invalid." };
    range.$lte = to;
  }
  if (range.$gte && range.$lte && range.$gte > range.$lte) return { error: "Start date must be before end date." };
  return { range: Object.keys(range).length ? range : null };
}

router.get("/", async (req, res) => {
  const filter = { userId: req.userId };
  const { month, category, keyword } = req.query;
  if (month && /^\d{4}-\d{2}$/.test(month)) {
    const start = new Date(`${month}-01T00:00:00.000Z`);
    const end = new Date(start); end.setUTCMonth(end.getUTCMonth() + 1);
    filter.date = { $gte: start, $lt: end };
  }
  if (category) filter.category = category;
  if (keyword) filter.$or = [
    { title: { $regex: escapeRegex(keyword), $options: "i" } },
    { notes: { $regex: escapeRegex(keyword), $options: "i" } }
  ];
  const transactions = await Transaction.find(filter).sort({ date: -1, createdAt: -1 });
  res.json({ transactions });
});

// Export only the signed-in user's records. Date values are ISO timestamps.
router.get("/export", async (req, res) => {
  const { range, error } = dateRange(req.query);
  if (error) return res.status(400).json({ message: error });
  const filter = { userId: req.userId };
  if (range) filter.date = range;
  if (req.query.category) filter.category = String(req.query.category).slice(0, 50);
  const records = await Transaction.find(filter).sort({ date: 1 }).lean();
  const rows = records.map(({ _id, title, amount, category, date, notes }) => ({
    id: String(_id), title, amount, category, date: new Date(date).toISOString(), notes: notes || ""
  }));
  const format = req.query.format === "csv" ? "csv" : "json";
  const stamp = new Date().toISOString().slice(0, 10);
  if (format === "json") {
    res.setHeader("Content-Disposition", `attachment; filename=ledgr-export-${stamp}.json`);
    return res.json({ schemaVersion: 1, exportedAt: new Date().toISOString(), transactions: rows });
  }
  const columns = ["id", "title", "amount", "category", "date", "notes"];
  const csvCell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const csv = [columns.join(","), ...rows.map((row) => columns.map((key) => csvCell(row[key])).join(","))].join("\r\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename=ledgr-export-${stamp}.csv`);
  res.send(`\uFEFF${csv}`);
});

// Import is transactional per record, scoped to the authenticated user, and skips duplicates.
router.post("/import", async (req, res) => {
  const input = req.body?.transactions;
  if (!Array.isArray(input) || input.length === 0) return res.status(400).json({ message: "Choose a file containing at least one transaction." });
  if (input.length > 500) return res.status(400).json({ message: "Import is limited to 500 records per upload." });
  const valid = [];
  const errors = [];
  input.forEach((row, index) => {
    const title = typeof row?.title === "string" ? row.title.trim() : "";
    const category = typeof row?.category === "string" ? row.category.trim() : "";
    const amount = Number(row?.amount);
    const date = new Date(row?.date);
    const notes = typeof row?.notes === "string" ? row.notes.trim() : "";
    if (!title || title.length > 120 || !category || category.length > 50 || !Number.isFinite(amount) || amount <= 0 || Number.isNaN(date.getTime()) || notes.length > 500) {
      errors.push({ row: index + 1, message: "Required fields or values are invalid." });
      return;
    }
    valid.push({ title, amount, category, date, notes });
  });
  if (errors.length) return res.status(400).json({ message: "Some rows are invalid. No records were imported.", errors: errors.slice(0, 20) });

  const seen = new Set();
  const unique = valid.filter((row) => {
    const key = `${row.title.toLowerCase()}|${row.amount}|${row.category.toLowerCase()}|${row.date.toISOString()}`;
    if (seen.has(key)) return false;
    seen.add(key); return true;
  });
  const existing = await Transaction.find({ userId: req.userId, date: { $in: unique.map((r) => r.date) } }).select("title amount category date").lean();
  const existingKeys = new Set(existing.map((r) => `${r.title.toLowerCase()}|${r.amount}|${r.category.toLowerCase()}|${new Date(r.date).toISOString()}`));
  const additions = unique.filter((r) => !existingKeys.has(`${r.title.toLowerCase()}|${r.amount}|${r.category.toLowerCase()}|${r.date.toISOString()}`));
  if (additions.length) await Transaction.insertMany(additions.map((r) => ({ ...r, userId: req.userId })), { ordered: true });
  res.status(201).json({ imported: additions.length, skippedDuplicates: input.length - additions.length, message: `${additions.length} transaction(s) imported; ${input.length - additions.length} duplicate(s) skipped.` });
});

router.post("/", async (req, res) => {
  const { title, amount, category, date, notes = "" } = req.body;
  if (!title?.trim() || !category?.trim() || !date || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    return res.status(400).json({ message: "Title, positive amount, category, and date are required." });
  }
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return res.status(400).json({ message: "A valid date is required." });
  const transaction = await Transaction.create({ userId: req.userId, title: title.trim(), amount: Number(amount), category: category.trim(), date: parsedDate, notes });
  res.status(201).json({ transaction });
});

router.put("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid transaction ID." });
  const allowed = ["title", "amount", "category", "date", "notes"];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  if ("amount" in updates && (!Number.isFinite(Number(updates.amount)) || Number(updates.amount) <= 0)) return res.status(400).json({ message: "Amount must be greater than zero." });
  if ("amount" in updates) updates.amount = Number(updates.amount);
  if ("date" in updates) { updates.date = new Date(updates.date); if (Number.isNaN(updates.date.getTime())) return res.status(400).json({ message: "A valid date is required." }); }
  const transaction = await Transaction.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, updates, { new: true, runValidators: true });
  if (!transaction) return res.status(404).json({ message: "Transaction not found." });
  res.json({ transaction });
});

router.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid transaction ID." });
  const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!transaction) return res.status(404).json({ message: "Transaction not found." });
  res.json({ message: "Transaction deleted." });
});

export default router;
