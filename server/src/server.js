import "dotenv/config";
import "express-async-errors";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import transactionRoutes from "./routes/transactions.js";
import budgetRoutes from "./routes/budgets.js";
import { authMiddleware } from "./middleware/auth.js";
import { errorHandler, notFound } from "./middleware/errors.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }), authRoutes);
app.use("/api/transactions", authMiddleware, transactionRoutes);
app.use("/api/budget", authMiddleware, budgetRoutes);
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;
connectDB().then(() => app.listen(port, () => console.log(`LEDGR API running at http://localhost:${port}`)))
  .catch((err) => { console.error("Failed to start:", err.message); process.exit(1); });
