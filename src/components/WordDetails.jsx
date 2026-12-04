import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, ChevronRight, GraduationCap, Lightbulb, Plus, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';
import AudioPlayer from './AudioPlayer';
import FavoriteButton from './FavoriteButton';
import SectionHeading from './SectionHeading';
import { useLibrary } from '../context/LibraryContext';
import { useSettings } from '../context/SettingsContext';
import { LANGUAGES, wordPath } from '../utils/format';

// Translated line in the learner's language; renders nothing when unavailable.
function Translated({ value, className = 'muted' }) {
  const { translate, language } = useSettings();
  const text = translate(value);
  return text ? <p className={className} lang={language}>{text}</p> : null;
}

function LinkedName({ name, links }) {
  const slug = links[name.toLowerCase()];
  return slug ? <Link to={wordPath(slug)} className="link-word">{name}</Link> : name;
}

function Section({ title, subtitle, children }) {
  return (
    <section className="section" aria-label={title}>
      <SectionHeading title={title} subtitle={subtitle} />
      <div className="stack">{children}</div>
    </section>
  );
}

function LinkedWords({ title, subtitle, items, links }) {
  const { translate } = useSettings();
  if (!items?.length) return null;
  return (
    <Section title={title} subtitle={subtitle}>
      <div className="mini-grid">
      {items.map((item) => (
        <article className="card lift" key={item.word}>
          <h3 className="word-title"><LinkedName name={item.word} links={links} /></h3>
          {translate(item.translation) && <p className="label">Meaning</p>}
          <Translated value={item.translation} className="translation" />
          {item.example && (
            <div className="divided">
              <p className="label">Example</p>
              <div className="example">
                <p>{item.example}</p>
                <Translated value={item.exampleTranslation} />
              </div>
            </div>
          )}
        </article>
      ))}
      </div>
    </Section>
  );
}

// Quick list of synonym or antonym names in the side column.
function NameChips({ title, items, links, tone }) {
  if (!items?.length) return null;
  return (
    <div>
      <p className="label">{title}</p>
      <div className="word-chips">
        {items.map((item) => {
          const slug = links[item.word.toLowerCase()];
          return slug ? (
            <Link key={item.word} to={wordPath(slug)} className="chip">{item.word}</Link>
          ) : (
            <span key={item.word} className={`badge ${tone}`}>{item.word}</span>
          );
        })}
      </div>
    </div>
  );
}

export default function WordDetails({ word, links = {} }) {
  const navigate = useNavigate();
  const { language, translate } = useSettings();
  const library = useLibrary();
  const [firstExample, ...moreExamples] = word.examples || [];
  const translation = translate(word.translations);
  const saved = library.inVocabulary(word._id);
  const learned = library.isLearned(word._id);

  const share = async () => {
    const data = { title: word.word, text: `${word.word}: ${word.definitions[0]?.text}`, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(data.url);
        toast.success('Link copied');
      }
    } catch (err) {
      if (err.name !== 'AbortError') toast.error('Could not share this word');
    }
  };

  // Go back inside the app; a direct visit falls back to the home screen.
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'));

  const hasSideWords = word.synonyms?.length > 0 || word.antonyms?.length > 0;

  return (
    <article className="detail">
      <header className="detail-bar">
        <button type="button" className="icon-btn" onClick={back} aria-label="Go back">
          <ArrowLeft size={18} />
        </button>
        <div>
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} aria-hidden="true" />
            {word.categoryId?.slug ? (
              <Link to={`/categories/${word.categoryId.slug}`}>{word.categoryId.name}</Link>
            ) : (
              <Link to="/browse">Dictionary</Link>
            )}
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page">{word.word}</span>
          </nav>
          <p className="muted small">{language === 'off' ? 'English' : `English - ${LANGUAGES[language]}`}</p>
        </div>
        <button type="button" className="icon-btn" onClick={share} aria-label="Share this word" title="Share">
          <Share2 size={18} />
        </button>
      </header>

      <div className="detail-grid">
      <div className="detail-main">
      <div className="card word-hero">
        <div className="badges">
          {word.partsOfSpeech.map((pos) => <span key={pos} className="badge primary">{pos}</span>)}
          {word.difficulty && <span className="badge purple">{word.difficulty}</span>}
        </div>
        <h1>{word.word}</h1>
        <div className="phonetic-row">
          {word.phonetic && <p className="phonetic">{word.phonetic}</p>}
          <AudioPlayer word={word.word} audioUrl={word.audioUrl} variant="pill" />
        </div>

        <div className="meaning-box">
          <p className="label">Meaning</p>
          {translation && <p className="translation large" lang={language}>{translation}</p>}
          <p>{word.meanings?.join('; ') || word.definitions[0]?.text}</p>
        </div>

        {firstExample && (
          <div className="divided">
            <p className="label">Example</p>
            <div className="example">
              <p>{firstExample.sentence}</p>
              <Translated value={firstExample.translation} />
            </div>
          </div>
        )}

        <div className="hero-actions">
          <FavoriteButton wordId={word._id} word={word.word} withLabel />
          <button type="button" className={`btn ${saved ? 'btn-soft' : ''}`} onClick={() => library.toggleVocabulary(word._id)} aria-pressed={saved}>
            {saved ? <Check size={16} /> : <Plus size={16} />}
            {saved ? 'In my vocabulary' : 'Add to vocabulary'}
          </button>
          <button
            type="button"
            className={`btn ${learned ? 'btn-soft' : ''}`}
            onClick={() => library.toggleLearned(word._id)}
            aria-pressed={learned}
          >
            <GraduationCap size={16} />
            {learned ? 'Learned' : 'Mark as learned'}
          </button>
        </div>
      </div>

      <Section title="Definitions" subtitle="Every way this word is used">
        <div className="card">
          <ol className="definitions">
            {word.definitions.map((definition, index) => (
              <li key={index}>
                {definition.partOfSpeech && <span className="badge sky">{definition.partOfSpeech}</span>}
                <p>{definition.text}</p>
                <Translated value={definition.translation} />
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {moreExamples.length > 0 && (
        <Section title="More examples" subtitle="See it in context">
          <div className="card rows">
            {moreExamples.map((item, index) => (
              <div key={index} className="example">
                <p>{item.sentence}</p>
                <Translated value={item.translation} />
              </div>
            ))}
          </div>
        </Section>
      )}

      <LinkedWords title="Similar words" subtitle="Words with a similar meaning" items={word.synonyms} links={links} />
      <LinkedWords title="Opposite words" subtitle="Words that mean the opposite" items={word.antonyms} links={links} />

      {(word.usageNotes?.length > 0 || word.tip?.text) && (
        <Section title="When & why?" subtitle="How to use it well">
          {word.usageNotes?.length > 0 && (
            <div className="card notes">
              {word.usageNotes.map((note) => (
                <div key={note.title}>
                  <h3>{note.title}</h3>
                  <p>{note.body}</p>
                  <Translated value={note.translation} />
                </div>
              ))}
            </div>
          )}
          {word.tip?.text && (
            <aside className="card tip">
              <Lightbulb size={22} aria-hidden="true" />
              <div>
                <p className="label">Tip</p>
                <p>{word.tip.text}</p>
                <Translated value={word.tip.translation} />
              </div>
            </aside>
          )}
        </Section>
      )}

      {word.phrases?.length > 0 && (
        <Section title="Phrase usage" subtitle="Common phrases with this word">
          <div className="mini-grid">
          {word.phrases.map((item) => (
            <article className="card" key={item.phrase}>
              <h3 className="word-title">{item.phrase}</h3>
              <Translated value={item.translation} className="translation" />
              {item.meaning && <p>{item.meaning}</p>}
              {item.example && (
                <div className="divided">
                  <p className="label">Example</p>
                  <p>{item.example}</p>
                  <Translated value={item.exampleTranslation} />
                </div>
              )}
            </article>
          ))}
          </div>
        </Section>
      )}

      {word.verbForms?.length > 0 && (
        <Section title="Verb forms" subtitle="How the word changes">
          <dl className="card rows">
            {word.verbForms.map((form) => (
              <div key={form.label}>
                <dt className="label">{form.label}</dt>
                <dd>
                  <strong>{form.value}</strong>
                  <Translated value={form.translation} />
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {word.tenseExamples?.length > 0 && (
        <Section title="Past, present & future" subtitle="The word across tenses">
          <div className="card rows">
            {word.tenseExamples.map((item) => (
              <div key={item.tense}>
                <p className="label">{item.tense}</p>
                <p><strong>{item.sentence}</strong></p>
                <Translated value={item.translation} />
              </div>
            ))}
          </div>
        </Section>
      )}

      {word.wordOrigin && (
        <Section title="Word origin">
          <div className="card"><p>{word.wordOrigin}</p></div>
        </Section>
      )}

      </div>

      <aside className="detail-aside" aria-label="More about this word">
        {hasSideWords && (
          <div className="card aside-card stack">
            <h2>Similar &amp; opposite</h2>
            <NameChips title="Synonyms" items={word.synonyms} links={links} tone="success" />
            <NameChips title="Antonyms" items={word.antonyms} links={links} tone="danger" />
          </div>
        )}

        {word.relatedWords?.length > 0 && (
          <div className="card aside-card">
            <h2>Related vocabulary</h2>
            <ul className="recent-list">
              {word.relatedWords.map((item) => (
                <li key={item.word} style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
                  <p>
                    <strong><LinkedName name={item.word} links={links} /></strong>
                    {item.partOfSpeech && <span className="muted"> · {item.partOfSpeech}</span>}
                  </p>
                  <Translated value={item.translation} />
                </li>
              ))}
            </ul>
          </div>
        )}

        {(word.categoryId?.slug || word.tags?.length > 0) && (
          <div className="card aside-card">
            <h2>Category &amp; tags</h2>
            <div className="chips">
              {word.categoryId?.slug && (
                <Link to={`/categories/${word.categoryId.slug}`} className="chip is-active">{word.categoryId.name}</Link>
              )}
              {word.tags?.map((tag) => <span key={tag} className="chip static">#{tag}</span>)}
            </div>
          </div>
        )}
      </aside>
      </div>
    </article>
  );
}
