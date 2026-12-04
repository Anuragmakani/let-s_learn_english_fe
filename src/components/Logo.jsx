import { Link } from 'react-router-dom';
import { SITE } from '../utils/site';

// "A" and the Gujarati "અ" share one mark: the two languages of the dictionary.
export function LogoMark({ size = 22 }) {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path d="M3 19 8 5h1.6l5 14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M5 14.2h7.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="19" cy="7" r="2.6" fill="#7dd3fc" />
      </svg>
    </span>
  );
}

export default function Logo({ to = '/', onClick }) {
  return (
    <Link to={to} className="brand" onClick={onClick} aria-label={`${SITE.name} home`}>
      <LogoMark />
      <span className="brand-text">
        <span className="brand-name">{SITE.name}</span>
        <span className="brand-tag" lang="gu">{SITE.tagline}</span>
      </span>
    </Link>
  );
}
