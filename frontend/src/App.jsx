/**
 * App.jsx — Root component
 * Manages: view state (form → analyzing → results), file uploads, API calls.
 */

import { useState, useRef } from "react";
import { analyzeResume } from "./api";
import Beetle from "./components/Beetle";
import InputForm from "./components/InputForm";
import AnalyzingCard from "./components/AnalyzingCard";
import Results from "./components/Results";
import "./App.css";

// Beetles marching across the header
const PARADE_CONFIGS = [
  { size: 28, flip: true,  animate: true  },
  { size: 34, flip: false, animate: true  },
  { size: 42, flip: false, animate: true  },
  { size: 34, flip: true,  animate: true  },
  { size: 28, flip: false, animate: true  },
];

export default function App() {
  const [view, setView]               = useState("form");      // "form" | "analyzing" | "results"
  const [resumeText, setResumeText]   = useState("");
  const [fileText, setFileText]       = useState("");
  const [fileName, setFileName]       = useState("");
  const [jobDescription, setJobDesc]  = useState("");
  const [error, setError]             = useState(null);
  const [results, setResults]         = useState(null);
  const fileInputRef                  = useRef(null);

  // ── File handling ──────────────────────────────────────
  function handleFile(file) {
    if (!file) return;
    if (!file.name.match(/\.(pdf|txt|doc|docx)$/i)) {
      setError("Please upload a PDF, DOCX, or TXT file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setFileText(e.target.result);
      setFileName(file.name);
      setError(null);
    };
    reader.readAsText(file);
  }

  function clearFile() {
    setFileText("");
    setFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  // ── Analysis ───────────────────────────────────────────
  async function handleAnalyze() {
    const text = fileText || resumeText;
    setError(null);
    setView("analyzing");

    try {
      const data = await analyzeResume(text, jobDescription);
      setResults(data);
      setView("results");
    } catch (err) {
      setError(err.message);
      setView("form");
    }
  }

  function handleReset() {
    setView("form");
    setResults(null);
    setError(null);
    setResumeText("");
    setJobDesc("");
    clearFile();
  }

  const hasContent = (fileText || resumeText.trim()).length >= 100;
  const hasJD      = jobDescription.trim().length > 0;

  return (
    <div className="app">

      {/* ── Header ──────────────────────────────────── */}
      <header className="app-header">
        <h1>Resume Analyzer</h1>
        <p>ATS-accurate scoring · keyword mapping · formatting audit</p>
      </header>

      {/* ── Beetle parade ───────────────────────────── */}
      <div className="beetle-parade">
        {PARADE_CONFIGS.map((cfg, i) => (
          <Beetle key={i} size={cfg.size} flip={cfg.flip} animate={cfg.animate} />
        ))}
      </div>

      {/* ── Main content ────────────────────────────── */}
      <main className="app-main">
        {view === "form" && (
          <InputForm
            resumeText={resumeText}
            onResumeChange={setResumeText}
            fileName={fileName}
            fileText={fileText}
            onFile={handleFile}
            onClearFile={clearFile}
            fileInputRef={fileInputRef}
            jobDescription={jobDescription}
            onJobDescChange={setJobDesc}
            onAnalyze={handleAnalyze}
            canSubmit={hasContent}
            error={error}
          />
        )}

        {view === "analyzing" && <AnalyzingCard />}

        {view === "results" && results && (
          <Results data={results} hasJD={hasJD} onReset={handleReset} />
        )}
      </main>

      {/* ── Footer ──────────────────────────────────── */}
      <footer className="app-footer">
        Scoring model: keyword match (40%) · formatting (30%) · section completeness (20%) · file &amp; structure (10%)
      </footer>

    </div>
  );
}
