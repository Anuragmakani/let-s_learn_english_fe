import { Link, useSearchParams } from 'react-router-dom';
import { Search, SearchX } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import WordCard from '../components/WordCard';
import Pagination from '../components/Pagination';
import { Async, EmptyState } from '../components/Status';
import { useAuth } from '../context/AuthContext';
import { useAsync, usePageMeta } from '../hooks';
import { userService, wordService } from '../services';

const MATCH_LABELS = { synonym: 'Matched a synonym', meaning: 'Matched the meaning' };

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const page = Number(params.get('page')) || 1;
  const { user } = useAuth();
  usePageMeta(q ? `Search: ${q}` : 'Search');

  const results = useAsync(
    (signal) => (q ? wordService.search({ q, page }, signal) : Promise.resolve(null)),
    JSON.stringify([q, page])
  );

  const onTerm = (term) => {
    if (term !== q) setParams(term ? { q: term } : {}, { replace: true });
  };

  return (
    <>
      <header className="page-header">
        <h1>Search the dictionary</h1>
        <p>Results update as you type. Search by English word, meaning, synonym, or a Gujarati or Hindi translation.</p>
      </header>
      <SearchBar initialValue={q} onLiveChange={onTerm} autoFocus variant="hero" />

      <div className="section" aria-live="polite">
        {!q ? (
          <EmptyState title="Find a word" icon={Search}>
            Type part of a word, a meaning, a synonym, or a Gujarati or Hindi translation.
          </EmptyState>
        ) : (
          <Async state={results}>
            {({ data, pagination }) =>
              data.length ? (
                <>
                  <p className="muted" style={{ marginBottom: 16 }}>
                    <strong>{pagination.total}</strong> result{pagination.total === 1 ? '' : 's'} for “{q}”
                  </p>
                  <div className="card-grid">
                    {data.map((word) => (
                      <WordCard
                        key={word._id}
                        word={word}
                        label={MATCH_LABELS[word.matchedOn]}
                        onOpen={() => user && userService.recordSearch(q).catch(() => {})}
                      />
                    ))}
                  </div>
                  <Pagination pagination={pagination} onChange={(next) => setParams({ q, page: next })} />
                </>
              ) : (
                <EmptyState
                  title={`No words found for “${q}”`}
                  icon={SearchX}
                  action={<Link to="/browse" className="btn">Browse all words</Link>}
                >
                  Check the spelling or try a shorter part of the word.
                </EmptyState>
              )
            }
          </Async>
        )}
      </div>
    </>
  );
}
