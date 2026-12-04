import { AlertTriangle, BookOpen, RotateCcw } from 'lucide-react';

const SkeletonCard = () => (
  <div className="card skeleton-card" aria-hidden="true">
    <span className="skeleton sk-title" />
    <span className="skeleton sk-pill" />
    <span className="skeleton sk-line" />
    <span className="skeleton sk-line short" />
  </div>
);

/**
 * Loading placeholder.
 * variant: "cards" (a grid of word cards), "detail" (a word page), "list" or "spinner".
 */
export function Loading({ label = 'Loading', variant = 'cards', count = 4 }) {
  let body;
  if (variant === 'spinner') body = <div className="status"><span className="spinner" /></div>;
  else if (variant === 'detail') {
    body = (
      <div className="detail stack" aria-hidden="true">
        <span className="skeleton sk-hero" />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  } else if (variant === 'list') {
    body = (
      <div className="card stack" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => <span key={i} className={`skeleton sk-line ${i % 2 ? 'short' : ''}`} />)}
      </div>
    );
  } else {
    body = (
      <div className="card-grid" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }
  return (
    <div role="status" aria-live="polite">
      {body}
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function EmptyState({ title, children, icon: Icon = BookOpen, action }) {
  return (
    <div className="status card">
      <span className="status-icon"><Icon size={28} aria-hidden="true" /></span>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function ErrorMessage({ error, onRetry }) {
  return (
    <div className="status card error" role="alert">
      <span className="status-icon"><AlertTriangle size={28} aria-hidden="true" /></span>
      <h3>{error?.message || 'Something went wrong'}</h3>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry}>
          <RotateCcw size={16} /> Try again
        </button>
      )}
    </div>
  );
}

// Standard loading / error handling around a useAsync result.
export function Async({ state, children, skeleton = 'cards', count }) {
  if (state.error) return <ErrorMessage error={state.error} onRetry={state.reload} />;
  if (!state.data) return <Loading variant={skeleton} count={count} />;
  return children(state.data);
}
