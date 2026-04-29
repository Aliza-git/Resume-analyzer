/**
 * InputForm.jsx — Resume upload + paste + job description inputs
 */

import { useState, useCallback } from "react";

export default function InputForm({
  resumeText, onResumeChange,
  fileName, fileText, onFile, onClearFile, fileInputRef,
  jobDescription, onJobDescChange,
  onAnalyze, canSubmit, error,
}) {
  const [dragging, setDragging] = useState(false);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => setDragging(false), []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  }, [onFile]);

  const dropClass = ["drop-zone", dragging ? "dragging" : "", fileText ? "has-file" : ""].filter(Boolean).join(" ");

  return (
    <>
      {/* ── File Upload ─────────────────────────────── */}
      <div className="field-group">
        <label className="field-label">
          Resume <span className="required">*</span>
        </label>

        <div
          className={dropClass}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !fileText && fileInputRef.current?.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            accept=".pdf,.txt,.doc,.docx"
            style={{ display: "none" }}
            onChange={(e) => onFile(e.target.files[0])}
          />

          {fileText ? (
            <div className="file-badge">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              <span>{fileName}</span>
              <button onClick={(e) => { e.stopPropagation(); onClearFile(); }}>×</button>
            </div>
          ) : (
            <>
              <div className="drop-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
              </div>
              <div className="drop-title">Drop your resume here</div>
              <div className="drop-sub">
                PDF, DOCX, or TXT — or{" "}
                <button onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}>
                  browse files
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Paste fallback ──────────────────────────── */}
      <div className="field-group">
        <label className="field-label">
          Paste resume text <span className="optional">(alternative to upload)</span>
        </label>
        <textarea
          rows={fileText ? 3 : 7}
          placeholder={fileText ? "File loaded above — paste here to override it" : "Paste your resume as plain text…"}
          value={resumeText}
          onChange={(e) => onResumeChange(e.target.value)}
          disabled={!!fileText}
          style={fileText ? { opacity: 0.5 } : {}}
        />
      </div>

      {/* ── Job Description ─────────────────────────── */}
      <div className="field-group">
        <label className="field-label">
          Job description <span className="optional">(optional — enables full ATS keyword scoring)</span>
        </label>
        <textarea
          rows={6}
          placeholder="Paste the job description for keyword match scoring, gap analysis, and placement map…"
          value={jobDescription}
          onChange={(e) => onJobDescChange(e.target.value)}
        />
      </div>

      {/* ── Error ───────────────────────────────────── */}
      {error && (
        <div className="error-banner" role="alert">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* ── Submit ──────────────────────────────────── */}
      <button
        className="btn-analyze"
        onClick={onAnalyze}
        disabled={!canSubmit}
      >
        Analyze Resume
      </button>
    </>
  );
}
