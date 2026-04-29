/**
 * AnalyzingCard.jsx — Loading state with beetle animation and step labels
 */

import { useState, useEffect } from "react";
import Beetle from "./Beetle";

const STEPS = [
  "Parsing resume structure…",
  "Detecting section headers…",
  "Running keyword frequency analysis…",
  "Scoring formatting compatibility…",
  "Checking section completeness…",
  "Mapping keywords to job description…",
  "Calculating weighted ATS score…",
  "Beetles writing final report…",
];

export default function AnalyzingCard() {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStepIndex((i) => (i + 1) % STEPS.length);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="analyzing-card">
      <div className="analyzing-beetles">
        <Beetle size={36} flip={false} animate />
        <Beetle size={44} flip={false} animate />
        <Beetle size={36} flip={true}  animate />
      </div>
      <div className="analyzing-label">{STEPS[stepIndex]}</div>
      <div className="progress-bar">
        <div className="progress-fill" />
      </div>
    </div>
  );
}
