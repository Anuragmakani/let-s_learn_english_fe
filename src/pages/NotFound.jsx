import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import { usePageMeta } from '../hooks';

export default function NotFound() {
  usePageMeta('Page not found');
  return (
    <section className="not-found">
      <p className="big" aria-hidden="true">404</p>
      <h1>This page isn’t in our dictionary</h1>
      <p>The link may be broken or the page may have moved. Try searching for a word instead.</p>
      <SearchBar />
      <div className="button-row" style={{ justifyContent: 'center', marginTop: 6 }}>
        <Link to="/" className="btn btn-primary"><Home size={16} /> Go home</Link>
        <Link to="/browse" className="btn"><Compass size={16} /> Browse words</Link>
      </div>
    </section>
  );
}
