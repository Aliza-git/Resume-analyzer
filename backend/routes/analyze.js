/**
 * routes/analyze.js
 * POST /api/analyze — validates inputs, calls AI service, returns structured ATS analysis.
 */

const express = require("express");
const router = express.Router();
const { analyzeResume } = require("../services/claudeService");

router.post("/analyze", async (req, res) => {
  const { resumeText, jobDescription } = req.body;

  // ── Input validation ───────────────────────────────────
  if (!resumeText || typeof resumeText !== "string") {
    return res.status(400).json({ error: "resumeText is required." });
  }
  if (resumeText.trim().length < 100) {
    return res.status(400).json({ error: "Resume text is too short (min 100 characters)." });
  }


  try {
    const analysis = await analyzeResume(resumeText.trim(), jobDescription?.trim() || "");
    res.json({ success: true, data: analysis });
  } catch (err) {
    console.error("[Analyze Route]", err.message);
    if (err.status === 401) return res.status(500).json({ error: "Invalid Anthropic API key." });
    if (err.status === 429) return res.status(429).json({ error: "Rate limit hit. Please wait." });
    res.status(500).json({ error: "Analysis failed. Please try again." });
  }
});

module.exports = router;
