import { PARTS_OF_SPEECH } from '../../utils/format';

const translations = (prefix = 'translation', label = '') => [
  { key: `${prefix}.gu`, label: `${label}Gujarati` },
  { key: `${prefix}.hi`, label: `${label}Hindi` },
];

const linkedFields = [
  { key: 'word', label: 'Word', required: true, max: 80 },
  ...translations(),
  { key: 'example', label: 'Example', wide: true },
  ...translations('exampleTranslation', 'Example in '),
];

// Configuration for each repeating section of the word form.
export const SECTIONS = [
  {
    name: 'definitions',
    title: 'Definitions',
    min: 1,
    blank: { partOfSpeech: 'noun', text: '' },
    fields: [
      { key: 'partOfSpeech', label: 'Part of speech', type: 'select', options: PARTS_OF_SPEECH },
      { key: 'text', label: 'Definition', type: 'textarea', required: true, wide: true, max: 1000 },
      ...translations(),
    ],
  },
  {
    name: 'examples',
    title: 'Example sentences',
    blank: { sentence: '' },
    fields: [{ key: 'sentence', label: 'English sentence', required: true, wide: true, max: 500 }, ...translations()],
  },
  { name: 'synonyms', title: 'Synonyms', blank: { word: '' }, fields: linkedFields },
  { name: 'antonyms', title: 'Antonyms', blank: { word: '' }, fields: linkedFields },
  {
    name: 'relatedWords',
    title: 'Related words',
    blank: { word: '' },
    fields: [
      { key: 'word', label: 'Word', required: true, max: 80 },
      { key: 'partOfSpeech', label: 'Part of speech', max: 40 },
      ...translations(),
    ],
  },
  {
    name: 'usageNotes',
    title: 'When & why notes',
    blank: { title: '', body: '' },
    fields: [
      { key: 'title', label: 'Heading', required: true, wide: true, max: 120 },
      { key: 'body', label: 'Explanation', type: 'textarea', required: true, wide: true, max: 1500 },
      ...translations(),
    ],
  },
  {
    name: 'phrases',
    title: 'Phrase usage',
    blank: { phrase: '' },
    fields: [
      { key: 'phrase', label: 'Phrase', required: true, max: 150 },
      { key: 'meaning', label: 'Meaning', wide: true },
      ...translations(),
      { key: 'example', label: 'Example', wide: true },
      ...translations('exampleTranslation', 'Example in '),
    ],
  },
  {
    name: 'verbForms',
    title: 'Verb forms',
    blank: { label: '', value: '' },
    fields: [
      { key: 'label', label: 'Form', required: true, placeholder: 'Past tense', max: 60 },
      { key: 'value', label: 'Value', required: true, max: 80 },
      ...translations(),
    ],
  },
  {
    name: 'tenseExamples',
    title: 'Past, present & future',
    blank: { tense: 'Past', sentence: '' },
    fields: [
      { key: 'tense', label: 'Tense', type: 'select', options: ['Past', 'Present', 'Future'] },
      { key: 'sentence', label: 'Sentence', required: true, wide: true, max: 300 },
      ...translations(),
    ],
  },
];
