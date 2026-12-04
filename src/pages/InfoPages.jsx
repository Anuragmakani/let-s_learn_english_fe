import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, Bookmark, GraduationCap, Languages, Mail, MapPin, MessageCircle, Phone, Send, Volume2,
} from 'lucide-react';
import FormField from '../components/FormField';
import { usePageMeta } from '../hooks';
import { SITE } from '../utils/site';

function InfoHero({ eyebrow, title, children }) {
  return (
    <header className="info-hero">
      <span className="badge primary">{eyebrow}</span>
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </header>
  );
}

export function About() {
  usePageMeta('About us');
  const features = [
    [Languages, 'English ⇄ Gujarati', 'Look up English words with Gujarati (and Hindi) meanings, or search using a Gujarati word.'],
    [Volume2, 'Hear every word', 'Play the pronunciation of any word, from a recording or your browser’s voice.'],
    [BookOpen, 'Words in context', 'Definitions, example sentences, synonyms, antonyms, phrases and verb forms.'],
    [Bookmark, 'Save favorites', 'Keep the words you care about in your personal library.'],
    [GraduationCap, 'Track your learning', 'Build a vocabulary list and mark words as learned as you go.'],
  ];
  return (
    <>
      <InfoHero eyebrow="About us" title={`Learning English, made for Gujarati speakers`}>
        {SITE.name} is a modern English–Gujarati dictionary built to help students, professionals and lifelong learners
        understand words clearly and use them with confidence.
      </InfoHero>
      <section className="section" aria-label="What you can do">
        <div className="feature-grid">
          {features.map(([Icon, title, text]) => (
            <article key={title} className="card lift feature">
              <span className="section-icon"><Icon size={20} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="section card learn-card" aria-label="Get started">
        <div>
          <h2>Start with a single word</h2>
          <p className="muted" style={{ marginTop: 8 }}>Search the dictionary, or browse words from A to Z and by category.</p>
        </div>
        <div className="button-row">
          <Link to="/search" className="btn btn-primary btn-lg">Search the dictionary</Link>
          <Link to="/contact" className="btn btn-lg">Contact us</Link>
        </div>
      </section>
    </>
  );
}

export function Contact() {
  usePageMeta('Contact us');
  const [form, setForm] = useState({ name: '', subject: '', message: '' });
  const bind = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  // There is no contact API, so the message opens in the visitor's email app.
  const onSubmit = (event) => {
    event.preventDefault();
    const body = `${form.message}\n\n— ${form.name}`;
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <>
      <InfoHero eyebrow="Contact us" title="We’d love to hear from you">
        Found a missing word, a wrong meaning, or have an idea? Send us a message.
      </InfoHero>
      <div className="contact-grid">
        <div className="card">
          <h2 className="card-heading">Get in touch</h2>
          <div className="contact-item">
            <span className="section-icon"><Mail size={18} aria-hidden="true" /></span>
            <div><p className="muted small">Email</p><a href={`mailto:${SITE.email}`}>{SITE.email}</a></div>
          </div>
          {SITE.phone && (
            <div className="contact-item">
              <span className="section-icon"><Phone size={18} aria-hidden="true" /></span>
              <div><p className="muted small">Phone</p><a href={`tel:${SITE.phone}`}>{SITE.phone}</a></div>
            </div>
          )}
          {SITE.location && (
            <div className="contact-item">
              <span className="section-icon"><MapPin size={18} aria-hidden="true" /></span>
              <div><p className="muted small">Location</p><strong>{SITE.location}</strong></div>
            </div>
          )}
        </div>
        <form className="card form" onSubmit={onSubmit}>
          <h2 className="card-heading" style={{ margin: 0 }}><MessageCircle size={18} aria-hidden="true" style={{ verticalAlign: '-3px' }} /> Send a message</h2>
          <div className="form-grid">
            <FormField label="Your name" required maxLength={80} autoComplete="name" {...bind('name')} />
            <FormField label="Subject" required maxLength={120} {...bind('subject')} />
          </div>
          <label className="field">
            <span>Message</span>
            <textarea className="input" rows={5} required maxLength={2000} {...bind('message')} />
          </label>
          <p className="field-hint">Sending opens your email app with this message filled in.</p>
          <div><button type="submit" className="btn btn-primary"><Send size={16} /> Send message</button></div>
        </form>
      </div>
    </>
  );
}

// Describes what this app stores. Review and adapt the text for your own site before publishing.
export function Privacy() {
  usePageMeta('Privacy policy');
  return (
    <>
      <InfoHero eyebrow="Legal" title="Privacy policy">How {SITE.name} uses and protects your information.</InfoHero>
      <article className="card prose">
        <h2 style={{ marginTop: 0 }}>Information we collect</h2>
        <ul>
          <li><strong>Account details:</strong> your name, email address and password when you create an account.</li>
          <li><strong>Learning data:</strong> the words you save as favorites, add to your vocabulary or mark as learned.</li>
          <li><strong>History:</strong> words you view and terms you search for while signed in, so you can find them again.</li>
          <li><strong>Browser storage:</strong> your sign-in session, theme and translation language are kept in your browser.</li>
        </ul>
        <h2>How we use it</h2>
        <p>We use this information only to run the dictionary: to sign you in, show your library and progress, and remember your preferences. We do not sell your personal information.</p>
        <h2>Your choices</h2>
        <ul>
          <li>Clear your viewed words and search history at any time from <Link className="link" to="/library?tab=history">your library</Link>.</li>
          <li>Update your name or password from <Link className="link" to="/profile#settings">your dashboard</Link>.</li>
          <li>Log out to remove your session from this browser.</li>
        </ul>
        <h2>Contact</h2>
        <p>Questions about privacy? Email us at <a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
      </article>
    </>
  );
}

// General terms. Review and adapt the text for your own site before publishing.
export function Terms() {
  usePageMeta('Terms and conditions');
  return (
    <>
      <InfoHero eyebrow="Legal" title="Terms & conditions">The rules for using {SITE.name}.</InfoHero>
      <article className="card prose">
        <h2 style={{ marginTop: 0 }}>Using the dictionary</h2>
        <p>{SITE.name} is provided to help you learn and look up words. You may use it for personal and educational purposes.</p>
        <h2>Your account</h2>
        <p>You are responsible for keeping your password safe and for activity under your account. Please give accurate details when you register.</p>
        <h2>Content</h2>
        <p>We work to keep meanings, translations and examples accurate, but the dictionary may contain mistakes. Please don’t rely on it as the only source for legal, medical or other professional decisions. If you spot an error, <Link className="link" to="/contact">let us know</Link>.</p>
        <h2>Acceptable use</h2>
        <ul>
          <li>Don’t try to disrupt the service or access other people’s accounts.</li>
          <li>Don’t copy the dictionary content in bulk for redistribution.</li>
        </ul>
        <h2>Changes</h2>
        <p>We may update these terms from time to time. Continuing to use the site means you accept the current version.</p>
      </article>
    </>
  );
}
