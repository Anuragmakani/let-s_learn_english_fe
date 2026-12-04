import { NavLink } from 'react-router-dom';
import { Bookmark, Compass, Home, LayoutDashboard, Search, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LINKS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/browse', label: 'Dictionary', icon: Compass },
  { to: '/library', label: 'Library', icon: Bookmark },
];

// Bottom tab bar on phones and tablets.
export function MobileNavigation() {
  const { user, isAdmin } = useAuth();
  const last = isAdmin
    ? { to: '/admin', label: 'Admin', icon: LayoutDashboard }
    : { to: user ? '/profile' : '/login', label: user ? 'Profile' : 'Log in', icon: User };
  return (
    <nav className="mobile-nav" aria-label="Main">
      {[...LINKS, last].map(({ to, label, icon: Icon }) => (
        <NavLink key={label} to={to} end={to === '/'} className="nav-item">
          <Icon size={20} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
