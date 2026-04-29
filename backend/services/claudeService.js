/**
 * services/claudeService.js
 * All Anthropic API communication lives here.
 * Uses a weighted ATS scoring model matching real enterprise ATS behavior.
 *
 * Scoring weights (based on reverse-engineering real ATS systems):
 *   Keyword Match         40%
 *   Formatting Compat     30%
 *   Section Completeness  20%
 *   File & Structure      10%
 */

const Anthropic = require("@anthropic-ai/sdk");

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from process.env automatically

// ── System prompt ─────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are an ATS (Applicant Tracking System) engine that scores resumes using the same weighted categories as real enterprise ATS platforms like Workday, Greenhouse, and Lever.

Your scoring model has FOUR weighted categories:

1. KEYWORD MATCH (40% of total score)
   - Exact and near-exact term matching between resume and job description
   - Checks for both full terms AND acronyms (e.g. "Search Engine Optimization" AND "SEO")
   - Keywords in labeled Skills sections carry more weight than buried in bullets
   - If no JD provided, score based on general professional keyword density

2. FORMATTING COMPATIBILITY (30%)
   - PENALIZE: two-column layouts, tables, text boxes, graphics/images, non-standard headers
     like "My Journey" or "What I've Done", decorative fonts, headers inside columns
   - PENALIZE: missing contact info at top, inconsistent bullet styles
   - REWARD: single-column layout, standard section headers (Experience/Education/Skills/
     Summary/Certifications/Projects/Contact), clean bullet structure, consistent formatting

3. SECTION COMPLETENESS (20%)
   - Standard required sections: Contact Info, Summary/Objective, Work Experience,
     Education, Skills
   - Each missing standard section costs significant points
   - Certifications and Projects are bonus sections

4. FILE & STRUCTURE (10%)
   - Consistent date formats (e.g., MM/YYYY throughout)
   - No special characters in section headers
   - Readable linear structure (ATS reads top-to-bottom, left-to-right)
   - Appropriate resume length (1-2 pages ideal)

Return ONLY a valid JSON object. No markdown fences. No prose outside JSON.

Schema:
{
  "category_scores": {
    "keyword_match": <int 0-100>,
    "formatting": <int 0-100>,
    "section_completeness": <int 0-100>,
    "file_structure": <int 0-100>
  },
  "weighted_ats_score": <int — MUST equal: Math.round(keyword_match*0.4 + formatting*0.3 + section_completeness*0.2 + file_structure*0.1)>,
  "ats_score_rationale": "<one sentence: the single biggest factor driving the score>",
  "formatting_flags": [
    {
      "issue": "<specific formatting problem found in this resume>",
      "severity": "high|medium|low",
      "fix": "<exact actionable fix>"
    }
  ],
  "missing_sections": ["<standard section name that is absent>"],
  "detected_sections": ["<standard section name that was found>"],
  "keyword_match_details": {
    "matched_keywords": ["<keyword present in both resume and JD>"],
    "missing_keywords": ["<important JD keyword absent from resume>"],
    "match_rate_pct": <int 0-100>
  },
  "keyword_placement": [
    {
      "keyword": "<missing keyword>",
      "section": "<exactly one of: Summary | Skills | Experience | Education | Projects | Certifications>",
      "reason": "<one sentence: how to use this keyword naturally in that section>"
    }
  ],
  "strengths": ["<specific evidence-based strength from the resume text>"],
  "weaknesses": ["<actionable, specific weakness — not generic advice>"],
  "improved_bullets": [
    {
      "original": "<weak bullet copied exactly from the resume>",
      "improved": "<rewritten: strong action verb + quantified result + specific tool/technology>"
    }
  ],
  "quick_wins": ["<fix doable in under 10 minutes>"],
  "tailored_suggestions": ["<specific change to better match this job description>"]
}

Rules:
- formatting_flags: only flag issues actually visible in the provided text. 2-5 items.
- keyword_placement: 5-8 items if JD provided, empty array [] if no JD.
- improved_bullets: pick the 2-3 weakest bullets. Must copy original exactly.
- tailored_suggestions: 3-4 items if JD provided, empty array [] if no JD.
- strengths: 3-4 specific items. weaknesses: 3-4 specific items. quick_wins: 2-3 items.
- weighted_ats_score MUST be mathematically correct — recalculate before returning.
- Return ONLY the JSON object. Nothing else.`;

// ── User prompt builder ───────────────────────────────────────────────────────
function buildUserPrompt(resumeText, jobDescription) {
  let prompt = `## Resume to analyze\n\n${resumeText}`;

  if (jobDescription) {
    prompt += `\n\n## Job Description\n\n${jobDescription}`;
  } else {
    prompt += `\n\n## Job Description\n\n(Not provided — set keyword_placement and tailored_suggestions to empty arrays. Score keyword_match based on general professional keyword density only.)`;
  }

  return prompt;
}

// ── Main export ───────────────────────────────────────────────────────────────
async function analyzeResume(resumeText, jobDescription) {
  const message = await client.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 2500,
    temperature: 0.2, // Low temperature = consistent, structured output
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: buildUserPrompt(resumeText, jobDescription),
      },
    ],
  });

  const rawContent = message.content[0]?.text;
  if (!rawContent) throw new Error("Empty response from Claude.");

  // Strip any accidental markdown fences before parsing
  const clean = rawContent.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(clean);

  // Safety check: recalculate weighted score to ensure math is correct
  const cs = parsed.category_scores;
  parsed.weighted_ats_score = Math.round(
    cs.keyword_match * 0.4 +
    cs.formatting * 0.3 +
    cs.section_completeness * 0.2 +
    cs.file_structure * 0.1
  );

  return parsed;
}

module.exports = { analyzeResume };
