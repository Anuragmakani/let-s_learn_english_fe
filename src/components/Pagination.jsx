import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ pagination, onChange }) {
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages, total } = pagination;
  const go = (next) => {
    onChange(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" className="btn btn-sm" disabled={page <= 1} onClick={() => go(page - 1)} aria-label="Previous page">
        <ChevronLeft size={16} /> <span className="desktop-only">Previous</span>
      </button>
      <span>
        Page <strong>{page}</strong> of {pages} · {total} total
      </span>
      <button type="button" className="btn btn-sm" disabled={page >= pages} onClick={() => go(page + 1)} aria-label="Next page">
        <span className="desktop-only">Next</span> <ChevronRight size={16} />
      </button>
    </nav>
  );
}
