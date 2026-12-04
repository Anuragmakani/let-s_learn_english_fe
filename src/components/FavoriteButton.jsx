import { useState } from 'react';
import { Bookmark } from 'lucide-react';
import { useLibrary } from '../context/LibraryContext';

// `withLabel` renders a full button ("Save" / "Saved") instead of an icon button.
export default function FavoriteButton({ wordId, word, size = 18, withLabel, className = '' }) {
  const { isFavorite, toggleFavorite } = useLibrary();
  const [busy, setBusy] = useState(false);
  const active = isFavorite(wordId);

  const onClick = async () => {
    setBusy(true);
    await toggleFavorite(wordId);
    setBusy(false);
  };

  if (withLabel) {
    return (
      <button
        type="button"
        className={`btn ${active ? 'btn-primary' : ''} ${className}`}
        onClick={onClick}
        disabled={busy}
        aria-pressed={active}
      >
        <Bookmark size={16} fill={active ? 'currentColor' : 'none'} aria-hidden="true" />
        {active ? 'Saved to favorites' : 'Save to favorites'}
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`icon-btn ${active ? 'is-active' : ''} ${className}`}
      onClick={onClick}
      disabled={busy}
      aria-pressed={active}
      aria-label={active ? `Remove ${word} from bookmarks` : `Bookmark ${word}`}
      title={active ? 'Remove bookmark' : 'Bookmark'}
    >
      <Bookmark size={size} fill={active ? 'currentColor' : 'none'} />
    </button>
  );
}
