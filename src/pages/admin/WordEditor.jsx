import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import AudioPlayer from '../../components/AudioPlayer';
import Repeater, { Field } from '../../components/admin/Repeater';
import { SECTIONS } from '../../components/admin/wordFields';
import { Async } from '../../components/Status';
import { useAsync, usePageMeta } from '../../hooks';
import { adminService, categoryService, wordService } from '../../services';
import { DIFFICULTIES, fromList, toList } from '../../utils/format';

// Comma-separated inputs are kept as text while editing and split on save.
const toForm = (word = {}) => ({
  word: word.word || '',
  phonetic: word.phonetic || '',
  audioUrl: word.audioUrl || '',
  categoryId: word.categoryId || '',
  difficulty: word.difficulty || 'Beginner',
  status: word.status || 'published',
  meanings: fromList(word.meanings),
  gu: fromList(word.translations?.gu),
  hi: fromList(word.translations?.hi),
  tags: fromList(word.tags),
  wordOrigin: word.wordOrigin || '',
  tip: { text: word.tip?.text || '', translation: { gu: '', hi: '', ...word.tip?.translation } },
  ...Object.fromEntries(
    SECTIONS.map(({ name, min, blank }) => [name, word[name]?.length ? word[name] : min ? [structuredClone(blank)] : []])
  ),
});

const toPayload = ({ gu, hi, meanings, tags, categoryId, ...rest }) => ({
  ...rest,
  categoryId: categoryId || null,
  meanings: toList(meanings),
  tags: toList(tags),
  translations: { gu: toList(gu), hi: toList(hi) },
});

function WordForm({ id, initial, categories }) {
  const [form, setForm] = useState(() => toForm(initial));
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const set = (name, value) => setForm((current) => ({ ...current, [name]: value }));

  const simple = (name, label, extra = {}) => (
    <Field field={{ label, ...extra }} value={form[name]} onChange={(value) => set(name, value)} />
  );

  const upload = async (event) => {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await adminService.uploadAudio(file);
      set('audioUrl', res.audioUrl);
      toast.success('Audio uploaded. Save the word to keep it.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      input.value = '';
    }
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const payload = toPayload(form);
      if (id) await wordService.update(id, payload);
      else await wordService.create(payload);
      toast.success(id ? 'Word updated' : 'Word added');
      navigate('/admin/words');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form className="stack" onSubmit={onSubmit}>
      <fieldset className="card form">
        <legend>Basics</legend>
        <div className="form-grid">
          {simple('word', 'Word', { required: true, max: 80 })}
          {simple('phonetic', 'Phonetic spelling', { placeholder: '/əkˈsept/', max: 100 })}
          <label className="field">
            <span>Category</span>
            <select className="select" value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)}>
              <option value="">Uncategorised</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </label>
          {simple('difficulty', 'Difficulty', { type: 'select', options: DIFFICULTIES })}
          {simple('status', 'Status', { type: 'select', options: ['published', 'draft'] })}
          {simple('tags', 'Tags (comma separated)')}
          {simple('meanings', 'Short meanings (comma separated)', { wide: true })}
          {simple('gu', 'Gujarati translations (comma separated)')}
          {simple('hi', 'Hindi translations (comma separated)')}
          {simple('wordOrigin', 'Word origin (optional)', { type: 'textarea', wide: true, max: 1000 })}
        </div>
      </fieldset>

      <fieldset className="card form">
        <legend>Pronunciation audio</legend>
        <label className="field">
          <span>Upload a recording (MP3, WAV, OGG, WebM or M4A, up to 5 MB)</span>
          <input type="file" accept="audio/*" onChange={upload} disabled={uploading} />
        </label>
        {uploading && <p className="muted small" role="status">Uploading…</p>}
        {simple('audioUrl', 'Or an audio URL', { placeholder: 'https://…' })}
        <div className="button-row">
          {form.word && <AudioPlayer word={form.word} audioUrl={form.audioUrl} />}
          <span className="muted small">
            {form.audioUrl ? 'Playing the recording' : 'Without a recording the browser voice is used'}
          </span>
          {form.audioUrl && (
            <button type="button" className="btn btn-sm btn-danger" onClick={() => set('audioUrl', '')}>Remove audio</button>
          )}
        </div>
      </fieldset>

      {SECTIONS.map(({ name, ...section }) => (
        <Repeater key={name} {...section} items={form[name]} onChange={(items) => set(name, items)} />
      ))}

      <fieldset className="card form">
        <legend>Tip</legend>
        <div className="form-grid">
          <Field
            field={{ label: 'Tip', type: 'textarea', wide: true, max: 800 }}
            value={form.tip.text}
            onChange={(text) => set('tip', { ...form.tip, text })}
          />
          {[['gu', 'Gujarati'], ['hi', 'Hindi']].map(([code, label]) => (
            <Field
              key={code}
              field={{ label }}
              value={form.tip.translation[code]}
              onChange={(value) => set('tip', { ...form.tip, translation: { ...form.tip.translation, [code]: value } })}
            />
          ))}
        </div>
      </fieldset>

      {error && <p className="form-error" role="alert"><AlertCircle size={18} aria-hidden="true" /> {error}</p>}
      <div className="button-row sticky-actions">
        <button type="submit" className="btn btn-primary" disabled={busy || uploading}>
          <Save size={16} aria-hidden="true" />
          {busy ? 'Saving…' : id ? 'Save changes' : 'Add word'}
        </button>
        <Link to="/admin/words" className="btn">Cancel</Link>
      </div>
    </form>
  );
}

export default function WordEditor() {
  const { id } = useParams();
  usePageMeta(id ? 'Edit word' : 'Add word');
  const state = useAsync(async (signal) => {
    const [categories, word] = await Promise.all([
      categoryService.list({ all: true }, signal),
      id ? adminService.word(id, signal) : null,
    ]);
    return { categories: categories.data, word: word?.data };
  }, id || 'new');

  return (
    <>
      <header className="page-header">
        <Link to="/admin/words" className="link" style={{ marginBottom: 8 }}><ArrowLeft size={16} /> All words</Link>
        <h1>{id ? 'Edit word' : 'Add a new word'}</h1>
        <p>Fields marked * are required. Gujarati and Hindi meanings appear wherever the word is shown.</p>
      </header>
      <Async state={state} skeleton="list" count={8}>
        {({ categories, word }) => <WordForm key={id || 'new'} id={id} initial={word} categories={categories} />}
      </Async>
    </>
  );
}
