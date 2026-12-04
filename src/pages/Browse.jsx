import { NavLink, useParams, useSearchParams } from 'react-router-dom';
import { Compass, SearchX } from 'lucide-react';
import WordCard from '../components/WordCard';
import Pagination from '../components/Pagination';
import SectionHeading from '../components/SectionHeading';
import { Async, EmptyState } from '../components/Status';
import { useAsync, usePageMeta } from '../hooks';
import { categoryService, wordService } from '../services';
import useNavCategories from '../hooks/useNavCategories';
import { DIFFICULTIES } from '../utils/format';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

// Serves both /browse (A to Z) and /categories/:slug.
export default function Browse() {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page')) || 1;
  const difficulty = params.get('difficulty') || '';
  const letter = params.get('letter') || '';

  const state = useAsync(
    async (signal) => {
      const query = { page, difficulty: difficulty || undefined };
      if (slug) {
        const res = await categoryService.get(slug, query, signal);
        return { words: res.words, pagination: res.pagination, category: res.data };
      }
      const res = await wordService.list({ ...query, letter: letter || undefined }, signal);
      return { words: res.data, pagination: res.pagination };
    },
    JSON.stringify([slug, page, difficulty, letter])
  );

  const categories = useNavCategories();
  const category = state.data?.category;
  const title = slug ? category?.name || 'Category' : 'Browse words';
  usePageMeta(title, category?.description);

  const update = (changes) => {
    const next = { letter, difficulty, ...changes };
    setParams(Object.fromEntries(Object.entries(next).filter(([, value]) => value)));
  };

  return (
    <>
      <div className="page-header">
        <SectionHeading
          as="h1"
          title={title}
          subtitle={slug ? category?.description : 'Explore the dictionary from A to Z, by level or by category'}
          image={category?.image}
          icon={Compass}
        />
      </div>

      {categories.length > 0 && (
        <nav className="chips scroll" aria-label="Categories">
          <NavLink to="/browse" end className="chip">All words</NavLink>
          {categories.map((c) => (
            <NavLink key={c._id} to={`/categories/${c.slug}`} className="chip">{c.name}</NavLink>
          ))}
        </nav>
      )}

      <div className="card" style={{ padding: 14, marginBottom: 20 }}>
        {!slug && (
          <div className="chips scroll" role="group" aria-label="Filter by first letter" style={{ marginBottom: 10 }}>
            {['', ...LETTERS].map((value) => (
              <button
                key={value || 'all'}
                type="button"
                className={`chip letter ${letter === value ? 'is-active' : ''}`}
                aria-pressed={letter === value}
                onClick={() => update({ letter: value })}
              >
                {value || 'All'}
              </button>
            ))}
          </div>
        )}
        <div className="segmented" role="group" aria-label="Difficulty level">
          {['', ...DIFFICULTIES].map((level) => (
            <button
              key={level || 'all'}
              type="button"
              className={difficulty === level ? 'is-active' : ''}
              aria-pressed={difficulty === level}
              onClick={() => update({ difficulty: level })}
            >
              {level || 'All levels'}
            </button>
          ))}
        </div>
      </div>

      <Async state={state} count={6}>
        {({ words, pagination }) =>
          words.length ? (
            <>
              <div className="card-grid three">
                {words.map((word) => <WordCard key={word._id} word={word} />)}
              </div>
              <Pagination pagination={pagination} onChange={(next) => update({ page: next })} />
            </>
          ) : (
            <EmptyState title="No words here yet" icon={SearchX}>Try another letter or level.</EmptyState>
          )
        }
      </Async>
    </>
  );
}
