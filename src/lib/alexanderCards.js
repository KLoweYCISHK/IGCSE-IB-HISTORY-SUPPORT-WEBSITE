// Alexander II perspective cards. `id` is the card's existing database id, so students' saved
// evidence stays attached. Cards without an id are new; the loader creates them and marks them with seed_key.
// challengedBy names another card's key here; the loader swaps it for that card's id.
export const ALEXANDER_CARDS = [
  // Why did he reform?
  {
    key: 'forced', id: 'IYUBnD04FZLlakOKviIl', question: 'Why did he reform?',
    verdict: 'Forced', school: 'Marxist', historian: 'Lenin / Soviet historians', type: 'Historian',
    argument: 'Reform was forced on the autocracy by a revolutionary situation.',
    reasoning: 'Defeat in Crimea and a rise in peasant disturbances in the late 1850s.',
    challengedBy: 'liberator-himself',
  },
  {
    key: 'pragmatist', question: 'Why did he reform?',
    verdict: 'Pragmatist', school: 'Liberal', historian: 'Mosse (1958)', type: 'Historian',
    argument: 'Alexander reformed from above to prevent revolution from below.',
    reasoning: "His 1856 speech to the Moscow nobility; Crimea exposed Russia's backwardness.",
    challengedBy: 'forced',
  },
  // Alexander himself
  {
    key: 'liberator-himself', question: 'Alexander himself',
    verdict: 'Liberator', school: 'Liberal', historian: 'Traditional view', type: 'Historian',
    argument: 'Alexander personally drove emancipation through against noble resistance.',
    reasoning: 'He backed the Editing Commissions and overrode gentry objections.',
    challengedBy: 'reactionary',
  },
  {
    key: 'prepared', id: 'KpLxCe5VdaroLcXmtJsj', question: 'Alexander himself',
    verdict: 'Prepared', school: 'Liberal', historian: 'Lincoln', type: 'Historian',
    argument: 'He was the best prepared heir to the throne.',
    reasoning: 'His education under Zhukovsky and his experience on state committees.',
    challengedBy: 'reactionary',
  },
  {
    key: 'reactionary', question: 'Alexander himself',
    verdict: 'Reactionary', school: 'Liberal', historian: 'Seton-Watson', type: 'Historian',
    argument: 'He turned from reformer to reactionary after 1866.',
    reasoning: "After Karakozov's assassination attempt, he brought in conservative ministers (Shuvalov, D. Tolstoy).",
    challengedBy: 'liberator-himself',
  },
  // Liberation or control?
  {
    key: 'liberator', id: 'FcbCR12ZqzpTUAFyTgPh', question: 'Liberation or control?',
    verdict: 'Liberator', school: 'Liberal', historian: 'M.S. Anderson', type: 'Historian',
    argument: 'Emancipation was a great liberation.',
    reasoning: 'About 23 million serfs gained legal freedom in 1861.',
    challengedBy: 'controller',
  },
  {
    key: 'controller', id: 'gdkK6nNUa6yXBDE8U1IL', question: 'Liberation or control?',
    verdict: 'Controller', school: 'Revisionist', historian: 'Field, The End of Serfdom (1976)', type: 'Historian',
    argument: 'Emancipation was a bureaucratic act of state control.',
    reasoning: 'The mir and 49-year redemption payments kept peasants tied to the land.',
    challengedBy: 'liberator',
  },
  {
    key: 'autocrat', id: 'CS2TtKR3UhXUQRPK6bof', question: 'Liberation or control?',
    verdict: 'Autocrat', school: 'Conservative', historian: 'Karamzin / Pobedonostsev', type: 'Contemporary',
    argument: 'Autocracy is a natural necessity for Russia.',
    reasoning: "Russia's size and diversity needed one strong ruler.",
    challengedBy: 'trapped',
  },
  // Turning point?
  {
    key: 'landmark', id: 'Dtw0glZtEiwk9mUs4eON', question: 'Turning point?',
    verdict: 'Landmark', school: 'Liberal', historian: 'Lincoln, The Great Reforms (1990)', type: 'Historian',
    argument: 'It was the most important decree of the century.',
    reasoning: 'It opened the way to the zemstvo, judicial and military reforms.',
    challengedBy: 'overrated',
  },
  {
    key: 'overrated', id: 'b004wRnFoeOKoHEJGUkG', question: 'Turning point?',
    verdict: 'Overrated', school: 'Revisionist', historian: 'Moon, The Abolition of Serfdom in Russia (2001)', type: 'Historian',
    argument: 'Peasant life changed slowly; continuity outweighed change.',
    reasoning: 'Peasants still had communal land, payments and restricted movement.',
    challengedBy: 'landmark',
  },
  {
    key: 'betrayed', question: 'Turning point?',
    verdict: 'Betrayed', school: 'Social history', historian: 'Field, Rebels in the Name of the Tsar (1976)', type: 'Historian',
    argument: 'Peasants felt cheated by the settlement.',
    reasoning: 'The Bezdna unrest of 1861; the belief that the tsar\'s "true" freedom had been hidden from them.',
    challengedBy: 'liberator',
  },
  // Consequences
  {
    key: 'backfired', question: 'Consequences',
    verdict: 'Backfired', school: 'Liberal', historian: 'Seton-Watson / Figes', type: 'Historian',
    argument: 'The reforms created the opposition that destroyed tsarism.',
    reasoning: "The zemstva, universities and courts produced an educated opposition, e.g. Zasulich's acquittal in 1878.",
    challengedBy: 'cut-short-stopping',
  },
  {
    key: 'trapped', id: 'MiSUTLgIl6cWs79BHQEU', question: 'Consequences',
    verdict: 'Trapped', school: 'Liberal', historian: 'Geoffrey Hosking', type: 'Historian',
    argument: 'An insoluble dilemma: the regime could not modernise without weakening autocracy.',
    reasoning: 'Each reform raised demands for a constitution.',
    challengedBy: 'autocrat',
  },
  {
    key: 'cut-short-terrorism', id: 'oG1sWbTxQp5nqsxoH3ol', question: 'Consequences',
    verdict: 'Cut short', school: 'Liberal', historian: 'Richard Pipes', type: 'Historian',
    argument: 'Terrorism helped the conservatives.',
    reasoning: "The 1881 assassination ended Loris-Melikov's proposals and empowered Pobedonostsev.",
    challengedBy: 'backfired',
  },
  {
    key: 'cut-short-stopping', id: '1nnGFD6bMba5IlLoNBhr', question: 'Consequences',
    verdict: 'Cut short', school: 'Liberal', historian: 'Edvard Radzinsky', type: 'Historian',
    argument: 'Stopping reform was the real danger.',
    reasoning: 'The counter-reforms under Alexander III built up the tensions behind 1905.',
    challengedBy: 'backfired',
  },
];
