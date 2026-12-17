export const UNITS = {
  russian_revolution: {
    label: 'The Russian Revolution',
    blurb: 'Historiographical schools on autocracy, revolution and the birth of the Soviet state.',
    topics: [
      'Alexander II',
      'Alexander III',
      'Nicholas II',
      '1905 Revolution',
      'Russia in WWI',
      'February Revolution 1917',
      'October Revolution 1917',
      'Civil War',
      "Lenin's rule",
      "Stalin's rise to power",
    ],
    schools: ['Liberal', 'Marxist', 'Revisionist', 'Social history', 'Conservative', 'Soviet', 'Libertarian', 'Post-revisionist'],
  },
  cold_war: {
    label: 'The Cold War',
    blurb: 'Orthodox, revisionist and post-revisionist readings of superpower rivalry.',
    topics: [
      'Origins of the Cold War',
      'Yalta & Potsdam',
      'Truman Doctrine & Marshall Plan',
      'Berlin Blockade',
      'Korean War',
      'Cuban Missile Crisis',
      'Vietnam',
      'Détente',
      'End of the Cold War',
    ],
    schools: ['Orthodox', 'Revisionist', 'Post-revisionist', 'Post-Cold War'],
  },
};

export const UNIT_KEYS = Object.keys(UNITS);

// The school of thought for a perspective: the saved one, or one named in the title
// (older entries were written like "Richard Pipes — Liberal school").
export function schoolOf(item) {
  if (item.school) return item.school;
  const name = (item.name || '').toLowerCase();
  const schools = [...(UNITS[item.unit]?.schools || [])].sort((a, b) => b.length - a.length);
  return schools.find((s) => name.includes(s.toLowerCase())) || '';
}

// "Richard Pipes — Liberal school" → "Richard Pipes"
export function historianName(item) {
  if (item.historian) return String(item.historian).trim();
  return (item.name || '').split(/\s+[—–-]\s+|\s*\(/)[0].trim() || item.name || '';
}

// Each school keeps one colour so students learn to spot it. Text and tint differ in lightness.
const SCHOOL_STYLES = [
  'bg-blue-100 text-blue-900',
  'bg-orange-100 text-orange-900',
  'bg-teal-100 text-teal-900',
  'bg-purple-100 text-purple-900',
  'bg-rose-100 text-rose-900',
  'bg-emerald-100 text-emerald-900',
  'bg-amber-100 text-amber-900',
  'bg-slate-200 text-slate-900',
];
export function schoolStyle(unit, school) {
  const i = (UNITS[unit]?.schools || []).indexOf(school);
  return SCHOOL_STYLES[i >= 0 ? i % SCHOOL_STYLES.length : SCHOOL_STYLES.length - 1];
}

// "Liberal" → "liberal historians"; used wherever students practise writing about a school.
export function schoolPhrase(school) {
  return school ? `${school.toLowerCase()} historians` : 'some historians';
}

// Students are assessed on the idea and its school of thought, not on who said it.
export function essayStarters(item) {
  const school = schoolOf(item);
  const who = schoolPhrase(school);
  const Who = who.charAt(0).toUpperCase() + who.slice(1);
  const view = school ? `the ${school.toLowerCase()} view` : 'this interpretation';
  return [
    `${Who} argue that …`,
    `${view.charAt(0).toUpperCase() + view.slice(1)} is that …, which suggests …`,
    `However, ${view} can be challenged because …`,
    `${Who} emphasise …, whereas other interpretations stress …`,
  ];
}

// Hides school names inside an idea ("libertarian histories suggest…") so a quiz question does not give its own answer away.
export function maskSchools(text, unit) {
  const names = [...(UNITS[unit]?.schools || [])].sort((a, b) => b.length - a.length);
  return names.reduce((t, n) => t.replace(new RegExp(`\\b${n}s?\\b`, 'gi'), '_____'), String(text || ''));
}

// students judge how convincing each perspective is when they add it
export const CONVINCING_LEVELS = ['Very convincing', 'Partly convincing', 'Not very convincing'];

// The short claim at the start of an idea ("Emancipation forced by crisis: …" → "Emancipation forced by crisis").
export function headline(item) {
  const text = String(item.argument || '').trim();
  const i = text.indexOf(':');
  if (i > 0 && i <= 90) return text.slice(0, i).trim();
  const first = text.split(/(?<=[.!?])\s/)[0] || text;
  return first.length > 120 ? `${first.slice(0, 117).trimEnd()}…` : first;
}

// The limitation part of a "• Strength: … • Limitation: …" evaluation.
export function limitationOf(item) {
  const m = String(item.evaluation || '').match(/Limitation:\s*([\s\S]*?)(?:\s*•\s*Strength:|$)/i);
  return m ? m[1].trim() : '';
}

// Worked examples for the answer builder. Sides are set by school, so they apply to any idea of that school.
export const EXAMPLE_QUESTIONS = {
  'Alexander II': {
    question: 'How far did Alexander II deserve the title “Tsar Liberator”?',
    sides: { Liberal: 'for', Marxist: 'against', Soviet: 'against', Revisionist: 'against' },
    tip: 'Liberal historians see a genuine reformer, so they argue for. Marxist and revisionist historians argue he reformed to protect the autocracy or the state, so they argue against. Decide for yourself where any other school fits.',
  },
};

// The question headings each topic's cards are grouped under, in teaching order.
export const TOPIC_QUESTIONS = {
  'Alexander II': ['Why did he reform?', 'Liberation or control?', 'Alexander himself', 'Turning point?', 'Consequences'],
};

export const PERSPECTIVE_TYPES = ['Historian', 'Contemporary'];

// Question headings for a topic: the saved ones (or the defaults) first, then any others used on its cards.
export function questionsFor(topic, items = [], saved) {
  const set = saved || TOPIC_QUESTIONS[topic] || [];
  const used = [...new Set(items.filter((i) => i.topic === topic && i.question).map((i) => i.question))];
  return [...set, ...used.filter((q) => !set.includes(q))];
}

// How a card is named in links, e.g. "Overrated · Moon, The Abolition of Serfdom in Russia (2001)".
export function cardName(item) {
  if (!item) return '';
  const who = historianName(item);
  return [item.verdict, who].filter(Boolean).join(' · ') || headline(item);
}
