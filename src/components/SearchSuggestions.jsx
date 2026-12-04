import { CornerDownLeft, Search } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

export default function SearchSuggestions({ id, items, active, loading, error, term, onSelect }) {
  const { translate, language } = useSettings();

  let message = null;
  if (error) message = error;
  else if (loading && !items.length) message = 'Searching…';
  else if (!loading && !items.length) message = `No words found for “${term}”`;

  return (
    <div className="suggestions">
      {message && (
        <p className="suggestion-message" role="status">
          {loading && !error ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : <Search size={16} />}
          {message}
        </p>
      )}
      <ul id={id} role="listbox" aria-label="Suggestions">
        {!error && items.map((word, index) => {
          const translation = translate(word.translations);
          return (
            <li
              key={word._id}
              id={`${id}-${index}`}
              role="option"
              aria-selected={index === active}
              className={index === active ? 'is-active' : ''}
              // Select on mousedown so the input does not lose focus first.
              onMouseDown={(event) => {
                event.preventDefault();
                onSelect(word);
              }}
            >
              <Search size={16} aria-hidden="true" />
              <div>
                <strong>{word.word}</strong>
                <span className="muted small" lang={translation ? language : undefined}>
                  {translation || word.meanings?.[0] || word.definitions?.[0]?.text}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
      {!error && items.length > 0 && (
        <p className="suggestion-footer">
          <CornerDownLeft size={12} aria-hidden="true" /> Enter to see all results for “{term}”
        </p>
      )}
    </div>
  );
}
