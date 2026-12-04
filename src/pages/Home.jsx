import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  Clock,
  GraduationCap,
  History,
  Layers,
  Search,
  Sparkles,
} from "lucide-react";
import AudioPlayer from "../components/AudioPlayer";
import CategorySection from "../components/CategorySection";
import FavoriteButton from "../components/FavoriteButton";
import HeroArt from "../components/HeroArt";
import SearchBar from "../components/SearchBar";
import SectionHeading from "../components/SectionHeading";
import { Async, EmptyState, Loading } from "../components/Status";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";
import { useAsync, usePageMeta } from "../hooks";
import { categoryService, userService, wordService } from "../services";
import { formatDate, wordPath } from "../utils/format";

const DIRECTIONS = {
  "en-gu": {
    label: "English → ગુજરાતી",
    placeholder: "Type an English word, e.g. “happy”",
  },
  "gu-en": {
    label: "ગુજરાતી → English",
    placeholder: "ગુજરાતી શબ્દ લખો, e.g. “ખુશ”",
  },
};

function Hero({ hints }) {
  const { setLanguage } = useSettings();
  const [direction, setDirection] = useState("en-gu");

  // Both directions use the same search, which matches English words and Gujarati meanings.
  const choose = (key) => {
    setDirection(key);
    setLanguage("gu");
  };

  return (
    <section className="hero-section" aria-labelledby="hero-title">
      <div className="hero-copy">
        <span className="badge primary">
          <Sparkles size={14} aria-hidden="true" /> English ⇄ Gujarati
          dictionary
        </span>
        <h1 id="hero-title">
          Find the right word,{" "}
          <span className="accent">in English and ગુજરાતી.</span>
        </h1>
        <p>
          Meanings, pronunciation, examples, synonyms and a personal vocabulary
          that helps you learn something new every day.
        </p>

        <div className="hero-controls">
          <div
            className="segmented direction-toggle"
            role="group"
            aria-label="Translation direction"
          >
            {Object.entries(DIRECTIONS).map(([key, { label }]) => (
              <button
                key={key}
                type="button"
                className={direction === key ? "is-active" : ""}
                aria-pressed={direction === key}
                onClick={() => choose(key)}
              >
                <span lang={key === "gu-en" ? "gu" : "en"}>{label}</span>
              </button>
            ))}
          </div>
          <SearchBar
            variant="hero"
            placeholder={DIRECTIONS[direction].placeholder}
          />
          {hints.length > 0 && (
            <div className="hero-hints">
              <span>Try:</span>
              {hints.map((word) => (
                <Link key={word._id} to={wordPath(word.slug)} className="chip">
                  {word.word}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="hero-art">
        <HeroArt />
      </div>
    </section>
  );
}

function WordOfTheDay({ word }) {
  const { translate, language } = useSettings();
  const translation = translate(word.translations);
  const example = word.examples?.[0];
  return (
    <section className="section" aria-label="Word of the day">
      <article className="wotd">
        <div style={{ position: "relative", zIndex: 1 }}>
          <p className="eyebrow">
            <Sparkles size={14} aria-hidden="true" /> Word of the day ·{" "}
            {formatDate(new Date())}
          </p>
          <h2 className="wotd-word">
            <Link to={wordPath(word.slug)}>{word.word}</Link>
          </h2>
          <p className="wotd-phonetic">
            {[word.phonetic, word.partsOfSpeech?.join(", ")]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {translation && (
            <p className="wotd-translation" lang={language}>
              {translation}
            </p>
          )}
          <p className="wotd-def">{word.definitions?.[0]?.text}</p>
          <div className="wotd-actions">
            <Link to={wordPath(word.slug)} className="btn btn-light">
              Learn this word <ArrowRight size={16} />
            </Link>
            <AudioPlayer word={word.word} audioUrl={word.audioUrl} />
            <FavoriteButton wordId={word._id} word={word.word} />
          </div>
        </div>
        {(example || word.synonyms?.length > 0) && (
          <div className="wotd-side">
            {example && (
              <div>
                <p className="label">Example</p>
                <p>“{example.sentence}”</p>
                {translate(example.translation) && (
                  <p lang={language} style={{ opacity: 0.85 }}>
                    {translate(example.translation)}
                  </p>
                )}
              </div>
            )}
            {word.synonyms?.length > 0 && (
              <div>
                <p className="label">Synonyms</p>
                <p>
                  {word.synonyms
                    .slice(0, 4)
                    .map((s) => s.word)
                    .join(", ")}
                </p>
              </div>
            )}
          </div>
        )}
      </article>
    </section>
  );
}

function RecentActivity() {
  const history = useAsync((signal) => userService.history(signal));
  return (
    <section className="section" aria-label="Your recent activity">
      <SectionHeading
        title="Pick up where you left off"
        subtitle="Your recently searched and viewed words"
        icon={History}
        action={
          <Link to="/library?tab=history" className="link">
            View history <ArrowRight size={16} />
          </Link>
        }
      />
      <Async state={history} skeleton="list" count={4}>
        {({ data: { recentlyViewed, searches } }) =>
          recentlyViewed.length || searches.length ? (
            <div className="two-col">
              <div className="card">
                <h3 className="card-heading">Recently viewed</h3>
                {recentlyViewed.length ? (
                  <ul className="recent-list">
                    {recentlyViewed.slice(0, 5).map(({ word, viewedAt }) => (
                      <li key={word._id}>
                        <Clock size={16} className="muted" aria-hidden="true" />
                        <Link to={wordPath(word.slug)}>{word.word}</Link>
                        <span>{formatDate(viewedAt)}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted">No words viewed yet.</p>
                )}
              </div>
              <div className="card">
                <h3 className="card-heading">Recent searches</h3>
                {searches.length ? (
                  <div className="chips">
                    {searches.slice(0, 12).map((item) => (
                      <Link
                        key={item.term}
                        className="chip"
                        to={`/search?q=${encodeURIComponent(item.term)}`}
                      >
                        <Search size={14} aria-hidden="true" /> {item.term}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="muted">No searches yet.</p>
                )}
              </div>
            </div>
          ) : (
            <EmptyState title="Nothing here yet" icon={History}>
              Words you search for and open will show up here.
            </EmptyState>
          )
        }
      </Async>
    </section>
  );
}

function PopularCategories({ categories }) {
  return (
    <section className="section" aria-label="Popular categories">
      <SectionHeading
        title="Popular categories"
        subtitle="Explore words grouped by topic"
        icon={Layers}
        action={
          <Link to="/browse" className="link">
            Browse all <ArrowRight size={16} />
          </Link>
        }
      />
      <div className="category-grid">
        {categories.map((c, i) => (
          <Link
            key={c._id}
            to={`/categories/${c.slug}`}
            className="card lift category-tile"
          >
            {c.image ? (
              <img src={c.image} alt="" loading="lazy" />
            ) : (
              <span className={`tile-icon c${i % 4}`}>{c.name.charAt(0)}</span>
            )}
            <div>
              <h3>{c.name}</h3>
              <p>
                {c.wordCount} {c.wordCount === 1 ? "word" : "words"}
              </p>
            </div>
            <ArrowRight size={18} className="arrow" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}

function LearningProgress() {
  const profile = useAsync((signal) => userService.profile(signal));
  if (!profile.data) return <Loading variant="list" count={3} />;
  const { learned = 0, vocabulary = 0 } = profile.data.data.stats;
  const percent = vocabulary ? Math.round((learned / vocabulary) * 100) : 0;
  return (
    <div className="card learn-progress">
      <p className="eyebrow accent">Your progress</p>
      <div className="numbers">
        <strong>{learned}</strong>
        <span className="muted">of {vocabulary} words learned</span>
      </div>
      <div
        className="progress"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Words learned"
      >
        <span style={{ width: `${percent}%` }} />
      </div>
      <Link to="/library?tab=vocabulary" className="btn btn-primary">
        Practise my vocabulary <ArrowRight size={16} />
      </Link>
    </div>
  );
}

function DailyLearning() {
  const { user } = useAuth();
  return (
    <section className="section" aria-label="Daily vocabulary">
      <div className="card learn-card">
        <div>
          <p className="eyebrow accent">Daily vocabulary</p>
          <h2>Build your vocabulary, a few words a day</h2>
          <div className="learn-steps" style={{ marginTop: 18 }}>
            {[
              [Search, "Look it up", "Search any English or Gujarati word."],
              [
                Bookmark,
                "Save it",
                "Add words to favorites and your vocabulary.",
              ],
              [
                GraduationCap,
                "Learn it",
                "Mark words as learned and watch your progress grow.",
              ],
            ].map(([Icon, title, text]) => (
              <div key={title} className="learn-step">
                <span className="section-icon">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        {user ? (
          <LearningProgress />
        ) : (
          <div className="card learn-progress">
            <p className="eyebrow accent">Free account</p>
            <h3>Keep your words in one place</h3>
            <p className="muted">
              Create an account to save favorites, build your vocabulary and
              track what you have learned.
            </p>
            <div className="button-row">
              <Link to="/register" className="btn btn-primary">
                Create free account
              </Link>
              <Link to="/login" className="btn">
                Log in
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function Home() {
  usePageMeta();
  const { user } = useAuth();
  const categories = useAsync((signal) =>
    categoryService.list({ withWords: 4 }, signal),
  );
  const daily = useAsync((signal) => wordService.daily(signal));

  const filled = categories.data?.data.filter((c) => c.words?.length) || [];
  const hints = [daily.data?.data, ...filled.map((c) => c.words[0])]
    .filter(
      (word, i, list) =>
        word && list.findIndex((w) => w?._id === word._id) === i,
    )
    .slice(0, 4);

  return (
    <>
      <Hero hints={hints} />

      {daily.data && <WordOfTheDay word={daily.data.data} />}

      {user && <RecentActivity />}

      {filled.length > 0 && (
        <PopularCategories categories={filled.slice(0, 8)} />
      )}

      <DailyLearning />

      <Async state={categories}>
        {() =>
          !filled.length ? (
            <div className="section">
              <EmptyState title="No words yet">
                Run the seed script or add words from the admin panel.
              </EmptyState>
            </div>
          ) : (
            <section className="section" aria-label="Words by category">
              <SectionHeading
                title="Explore words"
                subtitle="A few words from every category"
                icon={Sparkles}
              />
              <nav className="chips scroll" aria-label="Jump to category">
                {filled.map((c) => (
                  <a key={c._id} href={`#${c.slug}`} className="chip">
                    {c.name}
                  </a>
                ))}
              </nav>
              {filled.map((c) => (
                <CategorySection key={c._id} category={c} />
              ))}
            </section>
          )
        }
      </Async>
    </>
  );
}
