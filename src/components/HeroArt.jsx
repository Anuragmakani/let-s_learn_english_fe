// Decorative illustration for the home hero: an open book with English and Gujarati word cards.
export default function HeroArt() {
  return (
    <svg viewBox="0 0 440 360" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="ha-page" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--surface)" />
          <stop offset="1" stopColor="var(--surface-2)" />
        </linearGradient>
      </defs>
      <ellipse cx="220" cy="320" rx="170" ry="18" fill="var(--primary)" opacity="0.08" />
      {/* Book */}
      <path d="M60 110c50-18 105-14 160 12v190c-55-26-110-30-160-12V110z" fill="url(#ha-page)" stroke="var(--border-strong)" strokeWidth="2" />
      <path d="M380 110c-50-18-105-14-160 12v190c55-26 110-30 160-12V110z" fill="url(#ha-page)" stroke="var(--border-strong)" strokeWidth="2" />
      <path d="M220 122v190" stroke="var(--border-strong)" strokeWidth="2" />
      <g stroke="var(--surface-3)" strokeWidth="6" strokeLinecap="round">
        <path d="M88 160c34-8 70-6 104 6" />
        <path d="M88 190c34-8 70-6 104 6" />
        <path d="M88 220c34-8 70-6 80 2" />
        <path d="M248 166c34-12 70-14 104-6" />
        <path d="M248 196c34-12 70-14 104-6" />
        <path d="M248 226c24-8 50-10 76-6" />
      </g>
      {/* English card */}
      <g transform="rotate(-8 120 80)">
        <rect x="56" y="34" width="132" height="92" rx="18" fill="var(--primary)" />
        <text x="80" y="96" fill="#fff" fontFamily="Plus Jakarta Sans, Inter, sans-serif" fontWeight="800" fontSize="52">Aa</text>
        <circle cx="166" cy="56" r="8" fill="#7dd3fc" />
      </g>
      {/* Gujarati card */}
      <g transform="rotate(7 330 70)">
        <rect x="262" y="22" width="132" height="92" rx="18" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="2" />
        <text x="290" y="88" fill="var(--purple-text)" fontFamily="Noto Sans Gujarati, sans-serif" fontWeight="700" fontSize="50">અ</text>
        <rect x="346" y="44" width="30" height="8" rx="4" fill="var(--secondary)" opacity="0.6" />
        <rect x="346" y="60" width="20" height="8" rx="4" fill="var(--secondary)" opacity="0.35" />
      </g>
      {/* Swap arrows between the cards */}
      <g transform="translate(200 70)" stroke="var(--secondary)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M0 0h36m-10-10 10 10-10 10" />
        <path d="M36 26H0m10-10L0 26l10 10" />
      </g>
      {/* Sound waves */}
      <g stroke="var(--purple)" strokeWidth="4" strokeLinecap="round" opacity="0.8">
        <path d="M404 182c8 10 8 26 0 36" />
        <path d="M418 172c14 16 14 40 0 56" />
      </g>
      <circle cx="40" cy="250" r="10" fill="var(--secondary)" opacity="0.25" />
      <circle cx="410" cy="280" r="6" fill="var(--primary)" opacity="0.3" />
    </svg>
  );
}
