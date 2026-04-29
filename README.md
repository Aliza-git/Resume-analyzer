# Resume Analyzer

ATS-accurate resume analyzer built with React, Node.js/Express, and Claude AI.

Scores resumes using the same weighted categories as real enterprise ATS platforms:
- **Keyword Match** (40%) — exact + near-exact term matching against the job description
- **Formatting Compatibility** (30%) — single-column, standard headers, no tables/graphics
- **Section Completeness** (20%) — checks for Contact, Summary, Experience, Education, Skills
- **File & Structure** (10%) — date consistency, parsable linear layout

Features: file upload (PDF/DOCX/TXT), formatting audit, section detection, keyword match rate,
keyword placement map, improved bullet points, and tailored suggestions.

---

## Folder Structure

```
resume-analyzer/
├── .gitignore
├── README.md
│
├── backend/
│   ├── .env.example          ← copy to .env, add your API key
│   ├── .gitignore
│   ├── package.json
│   ├── server.js             ← Express entry point
│   ├── routes/
│   │   └── analyze.js        ← POST /api/analyze
│   └── services/
│       └── claudeService.js  ← all Claude API logic + ATS prompt
│
└── frontend/
    ├── .gitignore
    ├── package.json          ← includes "proxy": "http://localhost:3001"
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js
        ├── index.css
        ├── api.js            ← centralised fetch helper
        ├── App.jsx           ← root component, state management
        ├── App.css           ← full design system
        └── components/
            ├── Beetle.jsx        ← animated SVG beetle with glasses
            ├── InputForm.jsx     ← drag-and-drop upload + paste + JD input
            ├── AnalyzingCard.jsx ← loading state with step labels
            └── Results.jsx       ← full results display (all sections)
```

---

## Prerequisites

- **Node.js 18+** → https://nodejs.org (check: `node -v`)
- **npm 9+** (comes with Node)
- **Anthropic API key** → https://console.anthropic.com/settings/keys

---

## Local Setup

### 1 — Backend

```bash
cd backend
npm install

# Create your .env file
cp .env.example .env
```

Open `.env` and paste your key:
```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxx
PORT=3001
```

Start the backend:
```bash
npm run dev    # uses nodemon — auto-restarts on file save
# OR
npm start      # plain node
```

You should see: `✅  Resume Analyzer API → http://localhost:3001`

### 2 — Frontend (new terminal tab)

```bash
cd frontend
npm install
npm start
```

React opens at **http://localhost:3000** automatically.
The `"proxy"` field in `frontend/package.json` forwards all `/api/*` requests to the backend.

---

## How It Works

1. User uploads a resume file or pastes text (+ optional job description)
2. React sends `POST /api/analyze` to the Express backend
3. Express validates input and calls `claudeService.analyzeResume()`
4. Claude is prompted as an ATS engine with four weighted scoring categories
5. The backend recalculates the weighted score mathematically before returning
6. React renders the structured results: score ring, category bars, keyword map, etc.

---

## API Reference

### `POST /api/analyze`

Request:
```json
{
  "resumeText": "Jane Doe\nSoftware Engineer...",
  "jobDescription": "We're looking for..."
}
```

Success response:
```json
{
  "success": true,
  "data": {
    "category_scores": {
      "keyword_match": 68,
      "formatting": 85,
      "section_completeness": 90,
      "file_structure": 80
    },
    "weighted_ats_score": 78,
    "ats_score_rationale": "Strong formatting but keyword match is limiting the score.",
    "formatting_flags": [...],
    "missing_sections": [],
    "detected_sections": ["Contact", "Summary", "Experience", "Education", "Skills"],
    "keyword_match_details": {
      "matched_keywords": ["Python", "SQL"],
      "missing_keywords": ["Kubernetes", "CI/CD"],
      "match_rate_pct": 62
    },
    "keyword_placement": [...],
    "strengths": [...],
    "weaknesses": [...],
    "improved_bullets": [...],
    "quick_wins": [...],
    "tailored_suggestions": [...]
  }
}
```

---

## Customization

| What | Where | How |
|------|-------|-----|
| Change AI model | `backend/services/claudeService.js` | Edit `model: "claude-sonnet-4-5"` |
| Change scoring weights | `claudeService.js` system prompt + weighted score calculation | Edit percentages in both places |
| Add PostgreSQL | Add `pg` to backend deps, create `db.js`, save results after each analysis | — |
| Add PDF text extraction | Add `pdf-parse` to backend, parse buffer before sending to Claude | — |
| Deploy frontend | `cd frontend && npm run build` → deploy `build/` to Vercel/Netlify | — |
| Deploy backend | Deploy to Railway, Render, or Fly.io; set `ANTHROPIC_API_KEY` env var | — |
