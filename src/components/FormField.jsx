import { useId, useState } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';

/**
 * Labelled input with an optional leading icon, hint and error message.
 * `type="password"` adds a show/hide toggle.
 */
export default function FormField({ label, icon: Icon, hint, error, type = 'text', className = '', ...props }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        {Icon && <Icon size={18} aria-hidden="true" />}
        <input
          id={id}
          className={`input ${isPassword ? 'has-toggle' : ''}`}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          style={Icon ? undefined : { paddingLeft: 14 }}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="input-toggle"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {hint && !error && <span id={`${id}-hint`} className="field-hint">{hint}</span>}
      {error && (
        <span id={`${id}-error`} className="field-error">
          <AlertCircle size={14} aria-hidden="true" /> {error}
        </span>
      )}
    </div>
  );
}
