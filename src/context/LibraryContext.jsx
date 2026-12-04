import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { userService } from '../services';
import { useAuth } from './AuthContext';

const EMPTY = { favorites: [], vocabulary: [] };
const LibraryContext = createContext(null);

// The signed-in user's bookmarks and vocabulary, shared by every card and button.
export function LibraryProvider({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [state, setState] = useState(EMPTY);
  const userId = user?.id;

  useEffect(() => {
    setState(EMPTY);
    if (!userId) return undefined;
    let active = true;
    userService.state()
      .then((res) => active && setState(res.data))
      .catch((err) => toast.error(err.message));
    return () => {
      active = false;
    };
  }, [userId]);

  const run = useCallback(
    async (request, message) => {
      if (!userId) {
        toast('Log in to save words');
        navigate('/login', { state: { from: location.pathname + location.search } });
        return false;
      }
      try {
        const res = await request();
        setState(res.data);
        if (message) toast.success(message);
        return true;
      } catch (err) {
        toast.error(err.message);
        return false;
      }
    },
    [userId, navigate, location]
  );

  const value = useMemo(() => {
    const favorites = new Set(state.favorites);
    const vocabulary = new Map(state.vocabulary.map((entry) => [entry.word, entry]));
    return {
      isFavorite: (id) => favorites.has(id),
      inVocabulary: (id) => vocabulary.has(id),
      isLearned: (id) => Boolean(vocabulary.get(id)?.learned),
      toggleFavorite: (id) =>
        favorites.has(id)
          ? run(() => userService.removeFavorite(id), 'Removed from bookmarks')
          : run(() => userService.addFavorite(id), 'Bookmarked'),
      toggleVocabulary: (id) =>
        vocabulary.has(id)
          ? run(() => userService.removeVocabulary(id), 'Removed from your vocabulary')
          : run(() => userService.addVocabulary(id), 'Added to your vocabulary'),
      toggleLearned: (id) => {
        const learned = !vocabulary.get(id)?.learned;
        return run(() => userService.setLearned(id, learned), learned ? 'Marked as learned' : 'Marked as not learned');
      },
    };
  }, [state, run]);

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useLibrary = () => useContext(LibraryContext);
