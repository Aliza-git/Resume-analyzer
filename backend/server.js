/**
 * server.js — Express entry point
 * Registers middleware, mounts routes, starts HTTP server.
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const analyzeRouter = require("./routes/analyze");

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json({ limit: "10mb" }));

// ── Routes ────────────────────────────────────────────────
app.use("/api", analyzeRouter);

// ── Health check ─────────────────────────────────────────
app.get("/health", (req, res) => res.json({ status: "ok" }));

// ── Global error handler ─────────────────────────────────
app.use((err, req, res, next) => {
  console.error("[Server Error]", err);
  res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`✅  Resume Analyzer API → http://localhost:${PORT}`);
});
