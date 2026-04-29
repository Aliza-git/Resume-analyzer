/**
 * api.js — centralised fetch helper
 * CRA's "proxy" field in package.json forwards /api/* → localhost:3001
 */

export async function analyzeResume(resumeText, jobDescription) {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resumeText, jobDescription }),
  });

  const json = await response.json();

  if (!response.ok) {
    throw new Error(json.error || "Something went wrong. Please try again.");
  }

  return json.data;
}
