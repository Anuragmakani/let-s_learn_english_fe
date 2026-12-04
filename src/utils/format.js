export const LANGUAGES = { gu: 'Gujarati', hi: 'Hindi', off: 'English only' };
export const PARTS_OF_SPEECH = [
  'noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition',
  'conjunction', 'interjection', 'phrasal verb', 'idiom', 'phrase',
];
export const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export const wordPath = (slug) => `/words/${encodeURIComponent(slug)}`;

// "a, b, c" or one per line  <->  ['a', 'b', 'c']
export const toList = (text) => text.split(/[,\n]/).map((item) => item.trim()).filter(Boolean);
export const fromList = (list) => (list || []).join(', ');
