import { Link, useSearchParams } from 'react-router-dom';
import { Bookmark, Check, Clock, GraduationCap, History, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import WordCard from '../components/WordCard';
import { Async, EmptyState } from '../components/Status';
import { useLibrary } from '../context/LibraryContext';
import { useAsync, usePageMeta } from '../hooks';
import { userService } from '../services';
import { formatDate, wordPath } from '../utils/format';

const TABS = { favorites: 'Favorites', vocabulary: 'My vocabulary', history: 'History' };
const TAB_ICONS = { favorites: Bookmark, vocabulary: GraduationCap, history: History };

function Favorites() {
  const { isFavorite } = useLibrary();
  const state = useAsync((signal) => userService.favorites(signal));
  return (
    <Async state={state}>
      {({ data }) => {
        const words = data.filter((word) => isFavorite(word._id));
        return words.length ? (
          <div className="card-grid three">
            {words.map((word) => <WordCard key={word._id} word={word} />)}
          </div>
        ) : (
          <EmptyState
            title="No favorites yet"
            icon={Bookmark}
            action={<Link to="/browse" className="btn btn-primary">Explore words</Link>}
          >
            Tap the bookmark icon on any word to save it here.
          </EmptyState>
        );
      }}
    </Async>
  );
}

function Vocabulary() {
  const library = useLibrary();
  const state = useAsync((signal) => userService.vocabulary(signal));
  return (
    <Async state={state}>
      {({ data }) => {
        const entries = data.filter((entry) => library.inVocabulary(entry.word._id));
        if (!entries.length) {
          return (
            <EmptyState
              title="Your vocabulary is empty"
              icon={GraduationCap}
              action={<Link to="/browse" className="btn btn-primary">Find words to learn</Link>}
            >
              Open a word and choose “Add to vocabulary”.
            </EmptyState>
          );
        }
        const learned = entries.filter((entry) => library.isLearned(entry.word._id)).length;
        return (
          <>
            <div className="card learn-progress" style={{ marginBottom: 16 }}>
              <div className="numbers">
                <strong>{learned}</strong>
                <span className="muted">of {entries.length} words learned</span>
              </div>
              <div
                className="progress"
                role="progressbar"
                aria-label="Words learned"
                aria-valuemin={0}
                aria-valuemax={entries.length}
                aria-valuenow={learned}
              >
                <span style={{ width: `${(learned / entries.length) * 100}%` }} />
              </div>
            </div>
            <div className="card-grid three">
              {entries.map(({ word, addedAt }) => (
                <WordCard
                  key={word._id}
                  word={word}
                  label={`Added ${formatDate(addedAt)}`}
                  footer={
                    <>
                      <button
                        type="button"
                        className={`btn btn-sm ${library.isLearned(word._id) ? 'btn-soft' : ''}`}
                        onClick={() => library.toggleLearned(word._id)}
                        aria-pressed={library.isLearned(word._id)}
                      >
                        {library.isLearned(word._id) ? <Check size={15} /> : <GraduationCap size={15} />}
                        {library.isLearned(word._id) ? 'Learned' : 'Mark as learned'}
                      </button>
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => library.toggleVocabulary(word._id)}>
                        <Trash2 size={15} /> Remove
                      </button>
                    </>
                  }
                />
              ))}
            </div>
          </>
        );
      }}
    </Async>
  );
}

function HistoryTab() {
  const state = useAsync((signal) => userService.history(signal));

  const clear = async () => {
    if (!window.confirm('Clear your recently viewed words and search history?')) return;
    try {
      await userService.clearHistory();
      state.reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Async state={state}>
      {({ data: { recentlyViewed, searches } }) =>
        recentlyViewed.length || searches.length ? (
          <div className="two-col">
            {recentlyViewed.length > 0 && (
              <div className="card">
                <h2 className="card-heading">Recently viewed</h2>
                <ul className="recent-list">
                  {recentlyViewed.map(({ word, viewedAt }) => (
                    <li key={word._id}>
                      <Clock size={16} className="muted" aria-hidden="true" />
                      <Link to={wordPath(word.slug)}>{word.word}</Link>
                      <span>{formatDate(viewedAt)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {searches.length > 0 && (
              <div className="card">
                <h2 className="card-heading">Search history</h2>
                <div className="chips">
                  {searches.map((item) => (
                    <Link key={item.term} className="chip" to={`/search?q=${encodeURIComponent(item.term)}`}>
                      <Search size={14} aria-hidden="true" /> {item.term}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <div>
              <button type="button" className="btn btn-danger" onClick={clear}><Trash2 size={16} /> Clear history</button>
            </div>
          </div>
        ) : (
          <EmptyState title="No history yet" icon={History}>Words you view and search for appear here.</EmptyState>
        )
      }
    </Async>
  );
}

export default function Library() {
  const [params, setParams] = useSearchParams();
  const tab = TABS[params.get('tab')] ? params.get('tab') : 'favorites';
  usePageMeta(TABS[tab]);

  return (
    <>
      <header className="page-header">
        <h1>My library</h1>
        <p>Your favorite words, personal vocabulary and history in one place.</p>
      </header>
      <div className="segmented tabs" role="group" aria-label="Library sections">
        {Object.entries(TABS).map(([key, label]) => {
          const Icon = TAB_ICONS[key];
          return (
            <button
              key={key}
              type="button"
              className={tab === key ? 'is-active' : ''}
              aria-pressed={tab === key}
              onClick={() => setParams({ tab: key }, { replace: true })}
            >
              <Icon size={16} aria-hidden="true" /> {label}
            </button>
          );
        })}
      </div>
      {tab === 'favorites' && <Favorites />}
      {tab === 'vocabulary' && <Vocabulary />}
      {tab === 'history' && <HistoryTab />}
    </>
  );
}
