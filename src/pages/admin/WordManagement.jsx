import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, Pencil, Plus, Search, SearchX, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Pagination from '../../components/Pagination';
import { Async, EmptyState } from '../../components/Status';
import { useAsync, useDebounce, usePageMeta } from '../../hooks';
import { adminService, categoryService, wordService } from '../../services';
import { DIFFICULTIES, wordPath } from '../../utils/format';

export default function WordManagement() {
  usePageMeta('Manage words');
  const [params, setParams] = useSearchParams();
  const query = Object.fromEntries(params);
  const [search, setSearch] = useState(query.q || '');
  const debounced = useDebounce(search.trim());

  const categories = useAsync((signal) => categoryService.list({ all: true }, signal));
  const words = useAsync((signal) => adminService.words(Object.fromEntries(params), signal), params.toString());

  // Changing a filter goes back to page 1.
  const update = (changes) => {
    const next = { ...Object.fromEntries(params), page: '', ...changes };
    setParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v)), { replace: true });
  };

  useEffect(() => {
    if (debounced !== (params.get('q') || '')) update({ q: debounced });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const act = async (request, message) => {
    try {
      await request();
      toast.success(message);
      words.reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const togglePublish = (word) => {
    const status = word.status === 'published' ? 'draft' : 'published';
    act(() => wordService.update(word._id, { status }), status === 'published' ? 'Published' : 'Unpublished');
  };

  const remove = (word) => {
    if (window.confirm(`Delete “${word.word}”? This cannot be undone.`)) {
      act(() => wordService.remove(word._id), 'Word deleted');
    }
  };

  const filter = (name, label, options) => (
    <select className="select" value={query[name] || ''} onChange={(e) => update({ [name]: e.target.value })} aria-label={label}>
      <option value="">{label}</option>
      {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
    </select>
  );

  return (
    <>
      <div className="toolbar spread">
        <div className="page-header" style={{ margin: 0 }}>
          <h1>Words</h1>
          <p>Add, edit, publish and remove dictionary entries and their Gujarati meanings.</p>
        </div>
        <Link to="/admin/words/new" className="btn btn-primary"><Plus size={16} /> Add word</Link>
      </div>

      <div className="card filter-bar">
        <div className="input-wrap">
          <Search size={18} aria-hidden="true" />
          <input
            className="input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search words"
            aria-label="Search words"
          />
        </div>
        {filter('categoryId', 'All categories', [
          ...(categories.data?.data || []).map((c) => [c._id, c.name]),
          ['none', 'Uncategorised'],
        ])}
        {filter('status', 'Any status', [['published', 'Published'], ['draft', 'Draft']])}
        {filter('difficulty', 'All levels', DIFFICULTIES.map((d) => [d, d]))}
        {filter('sort', 'Newest first', [['az', 'A to Z'], ['za', 'Z to A']])}
      </div>

      <Async state={words} skeleton="list" count={8}>
        {({ data, pagination }) =>
          data.length ? (
            <>
              <div className="card table-card">
                <div className="table-scroll">
                  <table className="table responsive">
                    <thead>
                      <tr>
                        <th>Word</th>
                        <th>Category</th>
                        <th>Level</th>
                        <th>Status</th>
                        <th><span className="sr-only">Actions</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.map((word) => (
                        <tr key={word._id}>
                          <td>
                            <div className="cell-title">{word.word}</div>
                            <div className="cell-sub">{word.partsOfSpeech.join(', ')}</div>
                          </td>
                          <td data-label="Category">{word.categoryId?.name || 'Uncategorised'}</td>
                          <td data-label="Level">{word.difficulty}</td>
                          <td data-label="Status">
                            <button
                              type="button"
                              className={`badge status-toggle ${word.status === 'published' ? 'success' : 'warning'}`}
                              onClick={() => togglePublish(word)}
                              title={word.status === 'published' ? 'Click to unpublish' : 'Click to publish'}
                            >
                              {word.status === 'published' ? 'Published' : 'Draft'}
                            </button>
                          </td>
                          <td>
                            <div className="actions">
                              <Link className="icon-btn sm" to={wordPath(word.slug)} aria-label={`View ${word.word}`} title="View"><Eye size={16} /></Link>
                              <Link className="icon-btn sm" to={`/admin/words/${word._id}`} aria-label={`Edit ${word.word}`} title="Edit"><Pencil size={16} /></Link>
                              <button type="button" className="icon-btn sm danger" onClick={() => remove(word)} aria-label={`Delete ${word.word}`} title="Delete">
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <Pagination pagination={pagination} onChange={(page) => update({ page })} />
            </>
          ) : (
            <EmptyState title="No words match these filters" icon={SearchX}>Try clearing the search or a filter.</EmptyState>
          )
        }
      </Async>
    </>
  );
}
