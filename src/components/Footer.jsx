import { Link } from 'react-router-dom';
import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import Logo from './Logo';
import useNavCategories from '../hooks/useNavCategories';
import { SITE, SOCIAL_LINKS } from '../utils/site';

const QUICK_LINKS = [
  ['/', 'Home'],
  ['/browse', 'Browse dictionary'],
  ['/search', 'Search words'],
  ['/library?tab=vocabulary', 'My vocabulary'],
  ['/about', 'About us'],
  ['/contact', 'Contact us'],
];

export default function Footer() {
  const categories = useNavCategories().slice(0, 6);
  const socials = SOCIAL_LINKS.filter((s) => s.url);
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-about">
          <Logo />
          <p>{SITE.description}</p>
          {socials.length > 0 && (
            <div className="socials">
              {socials.map((s) => (
                <a key={s.label} href={s.url} className="social" target="_blank" rel="noreferrer">
                  <Globe size={14} aria-hidden="true" /> {s.label}
                </a>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2>Quick links</h2>
          <ul className="footer-links">
            {QUICK_LINKS.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
          </ul>
        </div>

        <div>
          <h2>Categories</h2>
          <ul className="footer-links">
            {categories.map((c) => <li key={c._id}><Link to={`/categories/${c.slug}`}>{c.name}</Link></li>)}
            <li><Link to="/browse">All words A–Z</Link></li>
          </ul>
        </div>

        <div>
          <h2>Contact</h2>
          <ul className="footer-links footer-contact">
            <li><Mail size={16} aria-hidden="true" /><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            {SITE.phone && <li><Phone size={16} aria-hidden="true" /><a href={`tel:${SITE.phone}`}>{SITE.phone}</a></li>}
            {SITE.location && <li><MapPin size={16} aria-hidden="true" /><span>{SITE.location}</span></li>}
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© {year} {SITE.name}. All rights reserved.</p>
        <nav aria-label="Legal">
          <Link to="/privacy">Privacy policy</Link>
          <Link to="/terms">Terms &amp; conditions</Link>
          <Link to="/contact">Contact</Link>
        </nav>
      </div>
    </footer>
  );
}
