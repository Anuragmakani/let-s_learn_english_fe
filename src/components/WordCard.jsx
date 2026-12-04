import { Link } from 'react-router-dom';
import AudioPlayer from './AudioPlayer';
import FavoriteButton from './FavoriteButton';
import { useSettings } from '../context/SettingsContext';
import { wordPath } from '../utils/format';

const names = (list) => (list || []).slice(0, 3).map((item) => item.word).join(', ');
const LEVEL_TONE = { Beginner: 'success', Intermediate: 'sky', Advanced: 'purple' };

// The whole card opens the word page; the audio and bookmark buttons stay separately clickable.
export default function WordCard({ word, label, onOpen, footer }) {
  const { translate, language } = useSettings();
  const translation = translate(word.translations);
  const example = word.examples?.[0];
  const definition = word.definitions?.[0]?.text;

  return (
    <article className="card lift word-card">
      {label && <span className="badge primary card-label">{label}</span>}
      <div className="card-top">
        <div>
          <h3 className="word-title">
            <Link to={wordPath(word.slug)} className="stretched-link" onClick={onOpen}>
              {word.word}
            </Link>
          </h3>
          {word.phonetic && <p className="phonetic">{word.phonetic}</p>}
          <div className="badges">
            {word.partsOfSpeech?.map((pos) => <span key={pos} className="badge">{pos}</span>)}
            {word.difficulty && <span className={`badge ${LEVEL_TONE[word.difficulty] || ''}`}>{word.difficulty}</span>}
          </div>
        </div>
        <div className="actions">
          <AudioPlayer word={word.word} audioUrl={word.audioUrl} className="sm" />
          <FavoriteButton wordId={word._id} word={word.word} className="sm" />
        </div>
      </div>

      {translation && <p className="translation" lang={language}>{translation}</p>}
      {definition && <p className="definition">{definition}</p>}

      {example && (
        <div className="divided">
          <p className="label">Example</p>
          <div className="example">
            <p>{example.sentence}</p>
            {translate(example.translation) && <p className="muted" lang={language}>{translate(example.translation)}</p>}
          </div>
        </div>
      )}

      {(word.synonyms?.length > 0 || word.antonyms?.length > 0) && (
        <dl className="divided pairs">
          {word.synonyms?.length > 0 && (
            <div>
              <dt>Synonyms</dt>
              <dd>{names(word.synonyms)}</dd>
            </div>
          )}
          {word.antonyms?.length > 0 && (
            <div>
              <dt>Antonyms</dt>
              <dd>{names(word.antonyms)}</dd>
            </div>
          )}
        </dl>
      )}

      {footer && <div className="divided card-footer">{footer}</div>}
    </article>
  );
}
