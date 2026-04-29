/**
 * Beetle.jsx — SVG beetle with glasses
 * Props: size (px), flip (mirror), animate (bob up/down)
 */

export default function Beetle({ size = 34, flip = false, animate = false }) {
  const duration = (0.9 + Math.random() * 0.5).toFixed(2);
  const delay    = (Math.random() * 0.4).toFixed(2);
  const animName = flip ? "bobF" : "bob";
  const style    = animate
    ? { animation: `${animName} ${duration}s ease-in-out ${delay}s infinite alternate` }
    : flip
    ? { transform: "scaleX(-1)" }
    : {};

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      style={style}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Body */}
      <ellipse cx="32" cy="38" rx="16" ry="19" fill="#2d6a1f" />
      {/* Head */}
      <ellipse cx="32" cy="22" rx="11" ry="10" fill="#1a4011" />
      {/* Center line */}
      <line x1="32" y1="28" x2="32" y2="56" stroke="#1a4011" strokeWidth="1.5" />
      {/* Wings */}
      <ellipse cx="24" cy="38" rx="7.5" ry="18" fill="#3a8c28" />
      <ellipse cx="40" cy="38" rx="7.5" ry="18" fill="#3a8c28" />
      {/* Eyes (white) */}
      <circle cx="26" cy="20" r="5" fill="#fff" />
      <circle cx="38" cy="20" r="5" fill="#fff" />
      {/* Glasses frames */}
      <rect x="22" y="17" width="8" height="4" rx="2" fill="#1a1a2e" opacity="0.85" />
      <rect x="34" y="17" width="8" height="4" rx="2" fill="#1a1a2e" opacity="0.85" />
      {/* Glasses bridge */}
      <line x1="30" y1="19" x2="34" y2="19" stroke="#888" strokeWidth="0.8" />
      {/* Glasses arms */}
      <line x1="22" y1="17" x2="18" y2="14" stroke="#888" strokeWidth="1" />
      <line x1="42" y1="17" x2="46" y2="14" stroke="#888" strokeWidth="1" />
      {/* Pupils */}
      <circle cx="26" cy="20" r="2.5" fill="#3b82f6" />
      <circle cx="38" cy="20" r="2.5" fill="#3b82f6" />
      {/* Left legs */}
      <line x1="18" y1="30" x2="6"  y2="24" stroke="#1a4011" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="18" y1="36" x2="5"  y2="34" stroke="#1a4011" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="18" y1="42" x2="7"  y2="44" stroke="#1a4011" strokeWidth="1.5" strokeLinecap="round" />
      {/* Right legs */}
      <line x1="46" y1="30" x2="58" y2="24" stroke="#1a4011" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="46" y1="36" x2="59" y2="34" stroke="#1a4011" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="46" y1="42" x2="57" y2="44" stroke="#1a4011" strokeWidth="1.5" strokeLinecap="round" />
      {/* Antennae */}
      <line x1="26" y1="12" x2="22" y2="4" stroke="#1a4011" strokeWidth="1.3" strokeLinecap="round" />
      <line x1="38" y1="12" x2="42" y2="4" stroke="#1a4011" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="22" cy="4" r="2" fill="#1a4011" />
      <circle cx="42" cy="4" r="2" fill="#1a4011" />
    </svg>
  );
}
