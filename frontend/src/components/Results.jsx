/**
 * Results.jsx — Full ATS analysis display
 * Sections: weighted score ring + category bars, disclaimer,
 *           formatting audit, section detection, keyword match,
 *           strengths/weaknesses, quick wins, improved bullets,
 *           keyword placement map, tailored suggestions.
 */

import Beetle from "./Beetle";

// ── Helpers ────────────────────────────────────────────────
function catColor(v) {
  return v >= 75 ? "#16a34a" : v >= 50 ? "#d97706" : "#dc2626";
}

function ScoreRing({ score }) {
  const col  = catColor(score);
  const lbl  = score >= 75 ? "Pass" : score >= 50 ? "Borderline" : "Fail";
  const circ = 326.7;
  const dash = ((score / 100) * circ).toFixed(1);
  return (
    <div style={{ textAlign: "center" }}>
      <svg viewBox="0 0 120 120" style={{ width: 120 }}>
        <circle cx="60" cy="60" r="52" fill="none" stroke="#e5e7eb" strokeWidth="10" />
        <circle cx="60" cy="60" r="52" fill="none" stroke={col} strokeWidth="10"
          strokeLinecap="round" strokeDasharray={`${dash} ${circ}`}
          transform="rotate(-90 60 60)" />
        <text x="60" y="57" textAnchor="middle" fontSize="26" fontWeight="700"
          fill={col} fontFamily="IBM Plex Mono, monospace">{score}</text>
        <text x="60" y="74" textAnchor="middle" fontSize="13" fill="#6b7280"
          fontFamily="IBM Plex Sans, sans-serif">{lbl}</text>
      </svg>
      <div className="score-ring-label">Weighted ATS score</div>
    </div>
  );
}

function CategoryBars({ scores }) {
  const cats = [
    { name: "Keyword match",        key: "keyword_match",        wt: "40%" },
    { name: "Formatting",           key: "formatting",           wt: "30%" },
    { name: "Section completeness", key: "section_completeness", wt: "20%" },
    { name: "File & structure",     key: "file_structure",       wt: "10%" },
  ];
  return (
    <div className="category-bars">
      {cats.map((c) => {
        const v   = Math.round(scores[c.key] || 0);
        const col = catColor(v);
        return (
          <div className="category-row" key={c.key}>
            <span className="category-name">
              {c.name} <span className="category-weight">({c.wt})</span>
            </span>
            <div className="category-track">
              <div className="category-fill" style={{ width: `${v}%`, background: col }} />
            </div>
            <span className="category-pct">{v}</span>
          </div>
        );
      })}
    </div>
  );
}

const SECTION_PILL_CLASS = {
  Summary: "tag-blue", Skills: "tag-green", Experience: "tag-amber",
  Education: "tag-blue", Projects: "tag-green", Certifications: "tag-amber",
};

// ── Main component ─────────────────────────────────────────
export default function Results({ data, hasJD, onReset }) {
  const sc  = Math.round(data.weighted_ats_score || 0);
  const kmd = data.keyword_match_details || {};

  return (
    <div className="res" style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>

      {/* Header */}
      <div className="results-header">
        <div>
          <div className="results-title">ATS scan complete</div>
          <div className="results-sub">{data.ats_score_rationale}</div>
        </div>
        <button className="btn-reset" onClick={onReset}>← Analyze another</button>
      </div>

      {/* Disclaimer */}
      <div className="disclaimer">
        <span style={{ fontSize: "0.9rem", flexShrink: 0 }}>⚠</span>
        <span>
          This simulates real ATS scoring categories and weights — but every company
          configures their own thresholds. Use this as a directional signal, not an exact prediction.
        </span>
      </div>

      {/* Score + category bars */}
      <div className="score-grid">
        <ScoreRing score={sc} />
        <CategoryBars scores={data.category_scores || {}} />
      </div>

      {/* Formatting audit */}
      {data.formatting_flags?.length > 0 && (
        <div className="result-card amber">
          <div className="card-title">Formatting audit</div>
          <div className="fmt-grid">
            {data.formatting_flags.map((f, i) => (
              <div className="fmt-item" key={i}>
                <div className="fmt-dot" style={{
                  background: f.severity === "high" ? "#dc2626" : f.severity === "medium" ? "#d97706" : "#16a34a"
                }} />
                <div>
                  <div className="fmt-issue">{f.issue}</div>
                  <div className="fmt-fix">{f.fix}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section detection */}
      <div className="result-card">
        <div className="card-title">Section detection</div>
        <div className="section-lists">
          {data.detected_sections?.length > 0 && (
            <div>
              <div className="section-group-label">DETECTED</div>
              <ul className="tag-list">
                {data.detected_sections.map((s, i) => (
                  <li key={i} className={`tag tag-green`}>{s}</li>
                ))}
              </ul>
            </div>
          )}
          {data.missing_sections?.length > 0 && (
            <div>
              <div className="section-group-label">MISSING</div>
              <ul className="tag-list">
                {data.missing_sections.map((s, i) => (
                  <li key={i} className="tag tag-red">{s}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Keyword match */}
      {hasJD && (
        <div className="result-card blue">
          <div className="card-title">
            Keyword match — {Math.round(kmd.match_rate_pct || 0)}% match rate
          </div>
          <div className="match-rate-bar">
            <div className="match-rate-track">
              <div className="match-rate-fill" style={{ width: `${Math.round(kmd.match_rate_pct || 0)}%` }} />
            </div>
            <span className="match-rate-pct">{Math.round(kmd.match_rate_pct || 0)}%</span>
          </div>
          <div className="section-lists">
            {kmd.matched_keywords?.length > 0 && (
              <div>
                <div className="section-group-label">MATCHED IN RESUME</div>
                <ul className="tag-list">
                  {kmd.matched_keywords.map((k, i) => <li key={i} className="tag tag-green">{k}</li>)}
                </ul>
              </div>
            )}
            {kmd.missing_keywords?.length > 0 && (
              <div>
                <div className="section-group-label">MISSING FROM RESUME</div>
                <ul className="tag-list">
                  {kmd.missing_keywords.map((k, i) => <li key={i} className="tag tag-red">{k}</li>)}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Strengths + Weaknesses */}
      <div className="two-col">
        <div className="result-card green">
          <div className="card-title">Strengths</div>
          <ul className="prose-list green">
            {data.strengths?.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>
        <div className="result-card red">
          <div className="card-title">Weaknesses</div>
          <ul className="prose-list red">
            {data.weaknesses?.map((w, i) => <li key={i}>{w}</li>)}
          </ul>
        </div>
      </div>

      {/* Quick wins */}
      <div className="result-card amber">
        <div className="card-title">Quick wins</div>
        <ul className="tag-list">
          {data.quick_wins?.map((q, i) => <li key={i} className="tag tag-amber">{q}</li>)}
        </ul>
      </div>

      {/* Improved bullets */}
      <div className="result-card">
        <div className="card-title">Improved bullet points</div>
        <div className="bullet-list">
          {data.improved_bullets?.length > 0
            ? data.improved_bullets.map((b, i) => (
                <div className="bullet-card" key={i}>
                  <div className="bullet-before">
                    <span className="bullet-badge before">Before</span>
                    <p>{b.original}</p>
                  </div>
                  <div className="bullet-arrow">→</div>
                  <div className="bullet-after">
                    <span className="bullet-badge after">After</span>
                    <p>{b.improved}</p>
                  </div>
                </div>
              ))
            : <p className="empty-note">No bullets to improve.</p>
          }
        </div>
      </div>

      {/* Keyword placement map */}
      {hasJD && data.keyword_placement?.length > 0 && (
        <div className="result-card blue">
          <div className="card-title">Keyword placement map</div>
          <div className="card-subtitle">
            Exactly where to insert each missing keyword for maximum ATS weight
          </div>
          <div style={{ overflowX: "auto" }}>
            <table className="kw-table">
              <thead>
                <tr>
                  <th style={{ width: "26%" }}>Keyword</th>
                  <th style={{ width: "22%" }}>Add to section</th>
                  <th>How to use it</th>
                </tr>
              </thead>
              <tbody>
                {data.keyword_placement.map((k, i) => (
                  <tr key={i}>
                    <td><span className="kw-word">{k.keyword}</span></td>
                    <td>
                      <span className={`tag ${SECTION_PILL_CLASS[k.section] || "tag-blue"} section-pill`}>
                        {k.section}
                      </span>
                    </td>
                    <td style={{ fontSize: "0.78rem", color: "#6b7280", lineHeight: 1.45 }}>
                      {k.reason}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tailored suggestions */}
      {hasJD && data.tailored_suggestions?.length > 0 && (
        <div className="result-card blue">
          <div className="card-title">Tailored suggestions</div>
          <ul className="prose-list blue">
            {data.tailored_suggestions.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>
      )}

      {/* Beetle sign-off */}
      <div className="beetle-signoff">
        <Beetle size={26} />
        <span>Inspection complete. Good luck out there.</span>
      </div>

      <button className="btn-reset" onClick={onReset} style={{ alignSelf: "flex-start" }}>
        ← Analyze another resume
      </button>
    </div>
  );
}
