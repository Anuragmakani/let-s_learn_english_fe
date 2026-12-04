import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bookmark, ChevronDown, Compass, GraduationCap, Home, Info, LayoutDashboard, LogIn, LogOut,
  Mail, Menu, Moon, Search, Settings, Sun, User, X,
} from 'lucide-react';
import Logo from './Logo';
import SearchBar from './SearchBar';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import useClickOutside from '../hooks/useClickOutside';
import useNavCategories from '../hooks/useNavCategories';
import { LANGUAGES } from '../utils/format';

const NAV = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/browse', label: 'Dictionary', icon: Compass },
  { to: '/library?tab=vocabulary', label: 'Vocabulary', icon: GraduationCap, match: '/library' },
  { to: '/about', label: 'About', icon: Info },
];

function LanguageSelect({ className = '' }) {
  const { language, setLanguage } = useSettings();
  return (
    <select
      className={`select compact ${className}`}
      value={language}
      onChange={(e) => setLanguage(e.target.value)}
      aria-label="Translation language"
    >
      {Object.entries(LANGUAGES).map(([code, name]) => (
        <option key={code} value={code}>{name}</option>
      ))}
    </select>
  );
}

function ThemeToggle() {
  const { theme, toggleTheme } = useSettings();
  return (
    <button
      type="button"
      className="icon-btn"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
    >
      {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  );
}

function ProfileMenu() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);

  const signOut = () => {
    close();
    navigate('/');
    logout();
  };

  const item = (to, label, Icon) => (
    <Link to={to} className="menu-item" role="menuitem" onClick={close}>
      <Icon size={17} aria-hidden="true" /> {label}
    </Link>
  );

  return (
    <div className="dropdown" ref={ref}>
      <button
        type="button"
        className="dropdown-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${user.fullName}`}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="avatar" aria-hidden="true">{user.fullName.charAt(0).toUpperCase()}</span>
        <ChevronDown size={16} className="chevron desktop-only" aria-hidden="true" />
      </button>
      {open && (
        <div className="dropdown-menu" role="menu">
          <div className="dropdown-head">
            <strong>{user.fullName}</strong>
            <span>{user.email}</span>
          </div>
          {item('/profile', 'My dashboard', User)}
          {item('/library?tab=favorites', 'Saved words', Bookmark)}
          {item('/library?tab=vocabulary', 'My vocabulary', GraduationCap)}
          {item('/profile#settings', 'Settings', Settings)}
          {isAdmin && item('/admin', 'Admin dashboard', LayoutDashboard)}
          <div className="menu-sep" />
          <button type="button" className="menu-item danger" role="menuitem" onClick={signOut}>
            <LogOut size={17} aria-hidden="true" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

function MobileMenu({ onClose }) {
  const { user, isAdmin } = useAuth();
  const categories = useNavCategories();
  const ref = useRef(null);
  useClickOutside(ref, onClose);

  useEffect(() => {
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    ref.current?.querySelector('button')?.focus();
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  const { pathname } = useLocation();
  const link = ({ to, label, icon: Icon, match }) => (
    <NavLink
      key={to}
      to={to}
      end={to === '/'}
      onClick={onClose}
      className={({ isActive }) => `nav-link ${(match ? pathname.startsWith(match) : isActive) ? 'active' : ''}`}
    >
      <Icon size={19} aria-hidden="true" /> {label}
    </NavLink>
  );

  return (
    <>
      <div className="drawer-backdrop" aria-hidden="true" />
      <div className="drawer" ref={ref} role="dialog" aria-modal="true" aria-label="Menu">
        <div className="drawer-top">
          <Logo onClick={onClose} />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <nav aria-label="Mobile">
          {NAV.map(link)}
          {link({ to: '/search', label: 'Search', icon: Search })}
          {link({ to: '/contact', label: 'Contact', icon: Mail })}
          {isAdmin && link({ to: '/admin', label: 'Admin dashboard', icon: LayoutDashboard })}
        </nav>
        <label className="field">
          <span>Translation language</span>
          <LanguageSelect />
        </label>
        {categories.length > 0 && (
          <nav aria-label="Categories">
            <p className="eyebrow">Categories</p>
            {categories.map((c) => (
              <NavLink key={c._id} to={`/categories/${c.slug}`} onClick={onClose}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                {c.name}
              </NavLink>
            ))}
          </nav>
        )}
        {!user && (
          <div className="stack">
            <Link to="/login" className="btn btn-block" onClick={onClose}><LogIn size={17} /> Log in</Link>
            <Link to="/register" className="btn btn-primary btn-block" onClick={onClose}>Create free account</Link>
          </div>
        )}
      </div>
    </>
  );
}

export default function Header() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const showSearch = pathname !== '/search' && pathname !== '/';

  return (
    <header className="header">
      <div className="header-inner">
        <button type="button" className="icon-btn mobile-only" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen}>
          <Menu size={20} />
        </button>
        <Logo />

        <nav className="main-nav desktop-only" aria-label="Main">
          {NAV.map(({ to, label, match }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => ((match ? pathname.startsWith(match) : isActive) ? 'active' : '')}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {showSearch && (
          <div className="header-search desktop-only">
            <SearchBar shortcut />
          </div>
        )}

        <div className="header-actions">
          {pathname !== '/search' && (
            <Link to="/search" className="icon-btn mobile-only" aria-label="Search">
              <Search size={19} />
            </Link>
          )}
          <LanguageSelect className="desktop-only" />
          <ThemeToggle />
          {user ? (
            <ProfileMenu />
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost desktop-only">Log in</Link>
              <Link to="/register" className="btn btn-primary desktop-only">Sign up</Link>
              <Link to="/login" className="icon-btn mobile-only" aria-label="Log in"><User size={19} /></Link>
            </>
          )}
        </div>
      </div>
      {menuOpen && <MobileMenu onClose={closeMenu} />}
    </header>
  );
}
