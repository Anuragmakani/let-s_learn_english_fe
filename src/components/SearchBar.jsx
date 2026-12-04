import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import SearchSuggestions from './SearchSuggestions';
import { useDebounce } from '../hooks';
import { wordService, userService } from '../services';
import { useAuth } from '../context/AuthContext';
import { wordPath } from '../utils/format';

/**
 * Default mode shows a suggestion dropdown.
 * With `onLiveChange`, the parent receives the debounced term and renders the results itself.
 * `variant="hero"` is the large search on the home page; `shortcut` focuses it with "/" or Ctrl/Cmd+K.
 */
export default function SearchBar({
  initialValue = '',
  onLiveChange,
  autoFocus,
  variant,
  shortcut,
  placeholder = 'Search a word, meaning or synonym',
}) {
  const [value, setValue] = useState(initialValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [result, setResult] = useState({ term: '', items: [], error: '' });
  const term = useDebounce(value.trim(), 250);
  const navigate = useNavigate();
  const { user } = useAuth();
  const listId = useId();
  const live = Boolean(onLiveChange);
  const inputRef = useRef(null);
  const hero = variant === 'hero';

  useEffect(() => {
    if (!shortcut) return undefined;
    const onKey = (event) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
      if ((event.key === '/' && !typing) || (event.key === 'k' && (event.metaKey || event.ctrlKey))) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shortcut]);

  useEffect(() => setValue(initialValue), [initialValue]);

  useEffect(() => {
    onLiveChange?.(term);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term]);

  useEffect(() => {
    setActive(-1);
    if (live || !term) return undefined;
    const controller = new AbortController();
    wordService.search({ q: term, limit: 6 }, controller.signal).then(
      (res) => !controller.signal.aborted && setResult({ term, items: res.data, error: '' }),
      (err) => !controller.signal.aborted && setResult({ term, items: [], error: err.message })
    );
    return () => controller.abort();
  }, [term, live]);

  const loading = result.term !== value.trim();
  const items = loading ? [] : result.items;
  const showList = !live && open && value.trim() !== '';

  const remember = (text) => user && userService.recordSearch(text).catch(() => {});

  const select = (word) => {
    remember(word.word);
    setOpen(false);
    setValue('');
    navigate(wordPath(word.slug));
  };

  const onSubmit = (event) => {
    event.preventDefault();
    const text = value.trim();
    if (!text) return;
    if (showList && items[active]) {
      select(items[active]);
      return;
    }
    remember(text);
    setOpen(false);
    if (live) onLiveChange(text);
    else navigate(`/search?q=${encodeURIComponent(text)}`);
  };

  const onKeyDown = (event) => {
    if (event.key === 'Escape') setOpen(false);
    if (!showList || !items.length) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((i) => (i + 1) % items.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((i) => (i <= 0 ? items.length - 1 : i - 1));
    }
  };

  return (
    <form className={`search ${hero ? 'hero-search' : ''}`} onSubmit={onSubmit} role="search">
      <Search size={hero ? 22 : 18} aria-hidden="true" />
      <input
        ref={inputRef}
        type="text"
        value={value}
        maxLength={100}
        autoFocus={autoFocus}
        onChange={(e) => {
          setValue(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        aria-label="Search the dictionary"
        autoComplete="off"
        {...(!live && {
          role: 'combobox',
          'aria-expanded': showList,
          'aria-controls': listId,
          'aria-activedescendant': active >= 0 ? `${listId}-${active}` : undefined,
        })}
      />
      {value && (
        <button type="button" className="clear-btn" onClick={() => setValue('')} aria-label="Clear search">
          <X size={16} />
        </button>
      )}
      {shortcut && !value && <kbd className="kbd" aria-hidden="true">/</kbd>}
      {hero && (
        <button type="submit" className="btn btn-primary search-submit">
          <span>Search</span> <ArrowRight size={18} aria-hidden="true" />
        </button>
      )}
      {showList && (
        <SearchSuggestions
          id={listId}
          items={items}
          active={active}
          loading={loading}
          error={loading ? '' : result.error}
          term={value.trim()}
          onSelect={select}
        />
      )}
    </form>
  );
}
