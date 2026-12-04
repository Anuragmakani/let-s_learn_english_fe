import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EyeOff, SearchX } from 'lucide-react';
import WordDetails from '../components/WordDetails';
import { ErrorMessage, EmptyState, Loading } from '../components/Status';
import { useAuth } from '../context/AuthContext';
import { useAsync, usePageMeta } from '../hooks';
import { userService, wordService } from '../services';

export default function WordPage() {
  const { slug } = useParams();
  const { user, loading: authLoading } = useAuth();
  // The user id is part of the key so admins can preview drafts once their session loads.
  const state = useAsync((signal) => wordService.get(slug, signal), `${slug}|${user?.id || ''}`);
  const word = state.data?.data;
  const wordId = word?._id;
  const published = word?.status === 'published';

  usePageMeta(
    word ? `${word.word} meaning` : 'Word',
    word ? `${word.word} ${word.phonetic}: ${word.definitions[0]?.text}` : undefined
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    if (user && wordId && published) userService.recordView(wordId).catch(() => {});
  }, [user, wordId, published]);

  if (state.error?.status === 404 && !authLoading) {
    return (
      <EmptyState
        title="Word not found"
        icon={SearchX}
        action={<Link to="/search" className="btn btn-primary">Search for another word</Link>}
      >
        This word is not in the dictionary yet.
      </EmptyState>
    );
  }
  if (state.error) return <ErrorMessage error={state.error} onRetry={state.reload} />;
  if (!word) return <Loading variant="detail" label="Loading word" />;

  return (
    <>
      {!published && (
        <p className="banner detail"><EyeOff size={18} aria-hidden="true" /> Draft preview: only admins can see this word.</p>
      )}
      <WordDetails word={word} links={state.data.links} />
    </>
  );
}
