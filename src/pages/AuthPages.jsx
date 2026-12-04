import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { AlertCircle, Bookmark, CheckCircle2, GraduationCap, Lock, Mail, User, Volume2 } from 'lucide-react';
import FormField from '../components/FormField';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { usePageMeta } from '../hooks';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(form, isRegister) {
  const errors = {};
  if (isRegister && !form.fullName.trim()) errors.fullName = 'Please enter your name';
  if (!form.email.trim()) errors.email = 'Please enter your email';
  else if (!EMAIL.test(form.email.trim())) errors.email = 'Enter a valid email address';
  if (!form.password) errors.password = 'Please enter your password';
  else if (isRegister && form.password.length < 8) errors.password = 'Use at least 8 characters';
  else if (isRegister && form.password.length > 72) errors.password = 'Use 72 characters or fewer';
  return errors;
}

function AuthAside({ isRegister }) {
  return (
    <aside className="auth-aside">
      <Logo />
      <div>
        <h2>{isRegister ? 'Start building your vocabulary today.' : 'Welcome back to your word journey.'}</h2>
        <p style={{ marginTop: 10 }}>English and Gujarati, side by side: meanings, pronunciation and examples for every word.</p>
      </div>
      <ul className="auth-points">
        <li><Bookmark size={20} aria-hidden="true" /> Save favorite words and find them on any device</li>
        <li><GraduationCap size={20} aria-hidden="true" /> Track the words you have learned</li>
        <li><Volume2 size={20} aria-hidden="true" /> Hear how every word is pronounced</li>
      </ul>
      <div className="auth-quote">
        <p className="gu" lang="gu">શબ્દ</p>
        <p>shabd · <em>word</em></p>
      </div>
    </aside>
  );
}

function AuthForm({ mode }) {
  const isRegister = mode === 'register';
  const { user, login, register } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  usePageMeta(isRegister ? 'Create account' : 'Log in');

  // Also handles the redirect right after a successful submit.
  if (user) return <Navigate to={location.state?.from || (user.role === 'admin' ? '/admin' : '/')} replace />;

  const update = (name) => (e) => {
    const next = { ...form, [name]: e.target.value };
    setForm(next);
    // After the first submit, re-check as the user types.
    if (touched) setErrors(validate(next, isRegister));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setTouched(true);
    const found = validate(form, isRegister);
    setErrors(found);
    if (Object.keys(found).length) {
      event.currentTarget.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    setBusy(true);
    try {
      if (isRegister) await register(form);
      else await login({ email: form.email, password: form.password });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <AuthAside isRegister={isRegister} />
      <div className="auth-main">
        <div className="auth-form">
          <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
          <p>{isRegister ? 'Save words and track what you learn. It’s free.' : 'Log in to see your saved words and progress.'}</p>

          <form className="form" onSubmit={onSubmit} noValidate>
            {isRegister && (
              <FormField
                label="Full name"
                icon={User}
                value={form.fullName}
                onChange={update('fullName')}
                error={errors.fullName}
                autoComplete="name"
                maxLength={80}
                placeholder="Your name"
                required
              />
            )}
            <FormField
              label="Email"
              icon={Mail}
              type="email"
              value={form.email}
              onChange={update('email')}
              error={errors.email}
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
            <FormField
              label="Password"
              icon={Lock}
              type="password"
              value={form.password}
              onChange={update('password')}
              error={errors.password}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              hint={isRegister ? 'At least 8 characters' : undefined}
              placeholder={isRegister ? 'Create a password' : 'Your password'}
              maxLength={isRegister ? 72 : undefined}
              required
            />
            {error && (
              <p className="form-error" role="alert"><AlertCircle size={18} aria-hidden="true" /> {error}</p>
            )}
            <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
              {busy ? <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> : <CheckCircle2 size={18} />}
              {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
            </button>
            <p className="auth-switch">
              {isRegister ? 'Already have an account? ' : 'New here? '}
              <Link className="link" to={isRegister ? '/login' : '/register'} state={location.state}>
                {isRegister ? 'Log in' : 'Create an account'}
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

// `key` resets the form when switching between the two pages.
export const Login = () => <AuthForm key="login" mode="login" />;
export const Register = () => <AuthForm key="register" mode="register" />;
