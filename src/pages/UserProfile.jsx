import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight, Bookmark, Eye, GraduationCap, KeyRound, LayoutDashboard, Library, LogOut, Moon, Settings, Target, User,
} from 'lucide-react';
import toast from 'react-hot-toast';
import FormField from '../components/FormField';
import { Async } from '../components/Status';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useAsync, usePageMeta } from '../hooks';
import { userService } from '../services';
import { LANGUAGES, formatDate } from '../utils/format';

const STATS = [
  ['favorites', 'Favorite words', 'favorites', Bookmark, ''],
  ['vocabulary', 'In vocabulary', 'vocabulary', Library, 'sky'],
  ['learned', 'Words learned', 'vocabulary', GraduationCap, 'success'],
  ['viewed', 'Recently viewed', 'history', Eye, 'purple'],
];

export default function UserProfile() {
  const { user, isAdmin, logout, setUser } = useAuth();
  const { language, setLanguage, theme, toggleTheme } = useSettings();
  const navigate = useNavigate();
  const profile = useAsync((signal) => userService.profile(signal));
  const [form, setForm] = useState({ fullName: user.fullName, currentPassword: '', newPassword: '' });
  const [busy, setBusy] = useState(false);
  usePageMeta('Your profile');
  const { hash } = useLocation();

  // The page loads lazily, so scroll to #settings once it has rendered.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const { fullName, currentPassword, newPassword } = form;
      const res = await userService.updateProfile({ fullName, ...(newPassword && { currentPassword, newPassword }) });
      setUser(res.user);
      setForm({ ...form, currentPassword: '', newPassword: '' });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const signOut = () => {
    navigate('/');
    logout();
  };

  const bind = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  return (
    <>
      <header className="page-header">
        <h1>My dashboard</h1>
        <p>Your saved words, learning progress and account settings.</p>
      </header>

      <div className="dash">
        <div className="dash-side">
          <div className="card profile-card">
            <span className="avatar lg" aria-hidden="true">{user.fullName.charAt(0).toUpperCase()}</span>
            <h2 className="profile-name" style={{ fontSize: '1.35rem', marginTop: 8 }}>{user.fullName}</h2>
            <p className="muted">{user.email}</p>
            <span className="badge primary">{isAdmin ? 'Administrator' : 'Learner'} · since {formatDate(user.createdAt)}</span>
            {isAdmin && (
              <Link to="/admin" className="btn btn-soft btn-block"><LayoutDashboard size={16} /> Open admin dashboard</Link>
            )}
            <button type="button" className="btn btn-danger btn-block" onClick={signOut}>
              <LogOut size={16} /> Log out
            </button>
          </div>

          <div className="card" id="settings">
            <h2 className="card-heading"><Settings size={18} aria-hidden="true" style={{ verticalAlign: '-3px' }} /> Preferences</h2>
            <label className="field">
              <span>Translation language</span>
              <select className="select" value={language} onChange={(e) => setLanguage(e.target.value)}>
                {Object.entries(LANGUAGES).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
              </select>
            </label>
            <div className="switch-row" style={{ marginTop: 8 }}>
              <div>
                <strong><Moon size={15} aria-hidden="true" style={{ verticalAlign: '-2px' }} /> Dark mode</strong>
                <span>Easier on the eyes at night</span>
              </div>
              <button
                type="button"
                role="switch"
                className="switch"
                aria-checked={theme === 'dark'}
                aria-label="Dark mode"
                onClick={toggleTheme}
              />
            </div>
          </div>
        </div>

        <div className="dash-main">
          <Async state={profile} skeleton="list" count={3}>
            {({ data }) => {
              const { learned = 0, vocabulary = 0 } = data.stats;
              const percent = vocabulary ? Math.round((learned / vocabulary) * 100) : 0;
              return (
                <>
                  <div className="stats">
                    {STATS.map(([key, label, tab, Icon, tone]) => (
                      <Link key={key} to={`/library?tab=${tab}`} className="card stat">
                        <span className={`stat-icon ${tone}`}><Icon size={20} aria-hidden="true" /></span>
                        <strong>{data.stats[key]}</strong>
                        <span className="muted small">{label}</span>
                      </Link>
                    ))}
                  </div>
                  <div className="card learn-progress">
                    <div className="card-heading-row">
                      <h2 className="card-heading"><Target size={18} aria-hidden="true" style={{ verticalAlign: '-3px' }} /> Learning progress</h2>
                      <span className="badge success">{percent}% complete</span>
                    </div>
                    <div className="numbers">
                      <strong>{learned}</strong>
                      <span className="muted">of {vocabulary} vocabulary words learned</span>
                    </div>
                    <div className="progress" role="progressbar" aria-label="Words learned" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
                      <span style={{ width: `${percent}%` }} />
                    </div>
                    <div className="button-row">
                      <Link to="/library?tab=vocabulary" className="btn btn-primary">Continue learning <ArrowRight size={16} /></Link>
                      <Link to="/browse" className="btn">Find new words</Link>
                    </div>
                  </div>
                </>
              );
            }}
          </Async>

          <form className="card form" onSubmit={save}>
            <h2 className="card-heading" style={{ margin: 0 }}>Account settings</h2>
            <div className="form-grid">
              <FormField label="Full name" icon={User} required maxLength={80} autoComplete="name" {...bind('fullName')} />
              <FormField label="Email" value={user.email} disabled readOnly hint="Your email cannot be changed here" />
              <FormField
                label="New password (optional)"
                icon={KeyRound}
                type="password"
                minLength={8}
                autoComplete="new-password"
                hint="At least 8 characters"
                {...bind('newPassword')}
              />
              {form.newPassword && (
                <FormField
                  label="Current password"
                  icon={KeyRound}
                  type="password"
                  required
                  autoComplete="current-password"
                  {...bind('currentPassword')}
                />
              )}
            </div>
            <div className="button-row">
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
