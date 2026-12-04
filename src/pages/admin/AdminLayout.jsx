import { NavLink, Outlet } from 'react-router-dom';
import { ArrowLeft, FolderOpen, LayoutDashboard, List, PlusCircle } from 'lucide-react';

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/words', label: 'Words', icon: List, end: true },
  { to: '/admin/words/new', label: 'Add word', icon: PlusCircle, end: true },
  { to: '/admin/categories', label: 'Categories', icon: FolderOpen },
];

export default function AdminLayout() {
  return (
    <div className="admin">
      <nav className="admin-side" aria-label="Admin sections">
        <p className="eyebrow side-title">Admin panel</p>
        {LINKS.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end}>
            <Icon size={18} aria-hidden="true" /> {label}
          </NavLink>
        ))}
        <span className="side-sep" aria-hidden="true" />
        <NavLink to="/" end>
          <ArrowLeft size={18} aria-hidden="true" /> Back to site
        </NavLink>
      </nav>
      <div className="admin-main">
        <Outlet />
      </div>
    </div>
  );
}
