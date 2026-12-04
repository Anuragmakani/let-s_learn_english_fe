import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, BookOpen, FolderOpen, List, Plus, PlusCircle, Users } from 'lucide-react';
import { Async } from '../../components/Status';
import { useAsync, usePageMeta } from '../../hooks';
import { adminService } from '../../services';
import { formatDate } from '../../utils/format';

export default function AdminDashboard() {
  usePageMeta('Admin dashboard');
  const state = useAsync((signal) => adminService.stats(signal));

  return (
    <>
      <div className="toolbar spread">
        <div className="page-header" style={{ margin: 0 }}>
          <h1>Dashboard</h1>
          <p>An overview of the dictionary content and its users.</p>
        </div>
        <Link to="/admin/words/new" className="btn btn-primary"><Plus size={16} /> Add word</Link>
      </div>
      <Async state={state} skeleton="list" count={6}>
        {({ data }) => (
          <div className="stack" style={{ gap: 20 }}>
            <div className="stats">
              {[
                ['Total words', data.totalWords, `${data.publishedWords} published`, BookOpen, ''],
                ['Categories', data.totalCategories, null, FolderOpen, 'sky'],
                ['Registered users', data.totalUsers, null, Users, 'purple'],
                ['Bookmarked words', data.totalBookmarks, null, Bookmark, 'success'],
              ].map(([label, value, note, Icon, tone]) => (
                <div className="card stat" key={label}>
                  <span className={`stat-icon ${tone}`}><Icon size={20} aria-hidden="true" /></span>
                  <strong>{value}</strong>
                  <span className="muted small">{label}</span>
                  {note && <span className="badge success" style={{ alignSelf: 'flex-start', marginTop: 4 }}>{note}</span>}
                </div>
              ))}
            </div>

            <div className="quick-actions">
              {[
                ['/admin/words/new', 'Add a new word', PlusCircle],
                ['/admin/words', 'Manage words', List],
                ['/admin/categories', 'Manage categories', FolderOpen],
              ].map(([to, label, Icon]) => (
                <Link key={to} to={to} className="card lift quick-action">
                  <span className="stat-icon" style={{ margin: 0 }}><Icon size={18} aria-hidden="true" /></span>
                  {label}
                  <ArrowRight size={16} className="muted" style={{ marginLeft: 'auto' }} aria-hidden="true" />
                </Link>
              ))}
            </div>

            <div className="card table-card">
              <div className="card-heading-row" style={{ padding: '18px 20px 0' }}>
                <h2 className="card-heading">Recently added words</h2>
                <Link to="/admin/words" className="link">View all <ArrowRight size={16} /></Link>
              </div>
              {data.recentWords.length ? (
                <div className="table-scroll">
                  <table className="table responsive">
                    <thead>
                      <tr><th>Word</th><th>Category</th><th>Status</th><th>Added</th></tr>
                    </thead>
                    <tbody>
                      {data.recentWords.map((word) => (
                        <tr key={word._id}>
                          <td><Link to={`/admin/words/${word._id}`} className="cell-title">{word.word}</Link></td>
                          <td data-label="Category">{word.categoryId?.name || 'Uncategorised'}</td>
                          <td data-label="Status">
                            <span className={`badge ${word.status === 'published' ? 'success' : 'warning'}`}>{word.status}</span>
                          </td>
                          <td data-label="Added" className="muted">{formatDate(word.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="muted" style={{ padding: 20 }}>No words yet.</p>
              )}
            </div>
          </div>
        )}
      </Async>
    </>
  );
}
