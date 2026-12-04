import { useState } from 'react';
import { ArrowDown, ArrowUp, FolderOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Async, EmptyState } from '../../components/Status';
import { useAsync, usePageMeta } from '../../hooks';
import { categoryService } from '../../services';

const BLANK = { name: '', description: '', image: '', status: 'active' };

function CategoryForm({ category, onDone, onCancel }) {
  const [form, setForm] = useState(() => ({
    name: category.name || '',
    description: category.description || '',
    image: category.image || '',
    status: category.status || 'active',
  }));
  const [busy, setBusy] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      if (category._id) await categoryService.update(category._id, form);
      else await categoryService.create(form);
      toast.success(category._id ? 'Category updated' : 'Category created');
      onDone();
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  };

  const bind = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  return (
    <form className="card form" onSubmit={onSubmit} style={{ marginBottom: 16, borderColor: 'var(--primary)', boxShadow: 'var(--ring)' }}>
      <h2 className="card-heading">{category._id ? `Edit ${category.name}` : 'New category'}</h2>
      <label className="field">
        <span>Name *</span>
        <input className="input" required maxLength={60} autoFocus {...bind('name')} />
      </label>
      <label className="field">
        <span>Description</span>
        <textarea className="input" rows={2} maxLength={300} {...bind('description')} />
      </label>
      <label className="field">
        <span>Image URL (optional)</span>
        <input className="input" type="url" placeholder="https://…" {...bind('image')} />
      </label>
      <label className="field">
        <span>Visibility</span>
        <select className="select" {...bind('status')}>
          <option value="active">Active</option>
          <option value="hidden">Hidden</option>
        </select>
      </label>
      <div className="button-row">
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save category'}</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function CategoryManagement() {
  usePageMeta('Manage categories');
  const state = useAsync((signal) => categoryService.list({ all: true }, signal));
  const [editing, setEditing] = useState(null);
  const [moving, setMoving] = useState(false);

  const done = () => {
    setEditing(null);
    state.reload();
  };

  const move = async (list, index, step) => {
    const ids = list.map((c) => c._id);
    [ids[index], ids[index + step]] = [ids[index + step], ids[index]];
    setMoving(true);
    try {
      await categoryService.reorder(ids);
      state.reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setMoving(false);
    }
  };

  const remove = async (category) => {
    const warning = category.wordCount ? ` Its ${category.wordCount} words will become uncategorised.` : '';
    if (!window.confirm(`Delete “${category.name}”?${warning}`)) return;
    try {
      await categoryService.remove(category._id);
      toast.success('Category deleted');
      done();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <div className="toolbar spread">
        <div className="page-header" style={{ margin: 0 }}>
          <h1>Categories</h1>
          <p>Group words by topic. Use the arrows to change the order shown on the site.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setEditing(BLANK)}>
          <Plus size={16} /> New category
        </button>
      </div>

      {editing && (
        <CategoryForm key={editing._id || 'new'} category={editing} onDone={done} onCancel={() => setEditing(null)} />
      )}

      <Async state={state} skeleton="list" count={6}>
        {({ data }) =>
          data.length ? (
            <ul className="card list" style={{ padding: '6px 20px' }}>
              {data.map((category, index) => (
                <li key={category._id}>
                  <div style={{ display: 'flex', gap: 14, alignItems: 'center', flex: 1, minWidth: 220 }}>
                    {category.image ? (
                      <img src={category.image} alt="" style={{ width: 48, height: 48, borderRadius: 12, objectFit: 'cover' }} />
                    ) : (
                      <span className={`tile-icon c${index % 4}`} style={{ width: 48, height: 48, borderRadius: 12 }}>{category.name.charAt(0)}</span>
                    )}
                    <div style={{ minWidth: 0 }}>
                      <strong>{category.name}</strong>{' '}
                      <span className={`badge ${category.status === 'hidden' ? 'warning' : 'success'}`}>
                        {category.status === 'hidden' ? 'Hidden' : 'Active'}
                      </span>
                      <p className="muted small">{category.description}</p>
                      <p className="muted small">{category.wordCount} words</p>
                    </div>
                  </div>
                  <div className="actions">
                    <button type="button" className="icon-btn sm" disabled={moving || index === 0} onClick={() => move(data, index, -1)} aria-label={`Move ${category.name} up`}>
                      <ArrowUp size={16} />
                    </button>
                    <button type="button" className="icon-btn sm" disabled={moving || index === data.length - 1} onClick={() => move(data, index, 1)} aria-label={`Move ${category.name} down`}>
                      <ArrowDown size={16} />
                    </button>
                    <button type="button" className="icon-btn sm" onClick={() => setEditing(category)} aria-label={`Edit ${category.name}`}>
                      <Pencil size={16} />
                    </button>
                    <button type="button" className="icon-btn sm danger" onClick={() => remove(category)} aria-label={`Delete ${category.name}`}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No categories yet" icon={FolderOpen}>Create your first category to group words by topic.</EmptyState>
          )
        }
      </Async>
    </>
  );
}
