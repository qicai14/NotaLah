import { escapeHtml } from '@notalah/shared';
import type { Account, CorpusNote, NoteEngagement } from './corpus';
import { cover } from './covers';
import { kit, p, ul } from './slides';

/**
 * Notes from other faculties (#211, ADR 0120), so the demo is not all computing. Demo and UAT seed only: the replay
 * leaves them out, so its measured figures (ADR 0117) stay reproducible.
 */

const author = (email: string, name: string, programme: string): Account => ({
  email,
  name,
  role: 'student',
  staffId: null,
  programme,
});

export const FACULTY_AUTHORS: Account[] = [
  author('nurul@gmail.com', 'Nurul Izzah', 'BA (Hons) Business Management'),
  author('arjun@gmail.com', 'Arjun Menon', 'BEng (Hons) Electrical and Electronic Engineering'),
  author('chloe@gmail.com', 'Chloe Wong', 'BA (Hons) Visual Communication Design'),
  author('farid@gmail.com', 'Farid Azman', 'LLB (Hons) Law'),
];
const [NURUL, ARJUN, CHLOE, FARID] = FACULTY_AUTHORS.map((a) => a.email);

interface Row {
  title: string;
  author: string;
  module: string;
  kicker: string;
  tags: string[];
  steps: [string, string, string];
  points: [string, string, string];
  ageHours: number;
}

const ROWS: Row[] = [
  {
    title: 'The marketing mix on one page',
    author: NURUL,
    module: 'BM028-3-2',
    kicker: 'Marketing Management',
    tags: ['marketing', 'business'],
    steps: ['Product', 'Price', 'Promotion'],
    points: ['Product solves a need', 'Price signals value', 'Place and promotion reach the buyer'],
    ageHours: 33,
  },
  {
    title: 'Reading a balance sheet',
    author: NURUL,
    module: 'AF012-3-1',
    kicker: 'Financial Accounting',
    tags: ['accounting', 'finance'],
    steps: ['Assets', 'Liabilities', 'Equity'],
    points: ['Assets = liabilities + equity', 'Current means within a year', 'Compare two years, not one'],
    ageHours: 45,
  },
  {
    title: "Kirchhoff's two circuit laws",
    author: ARJUN,
    module: 'EE021-3-2',
    kicker: 'Circuit Analysis',
    tags: ['circuits', 'engineering'],
    steps: ['Nodes', 'Loops', 'Solve'],
    points: ['Current into a node equals current out', 'Voltages round a loop sum to zero', 'Mark signs first'],
    ageHours: 57,
  },
  {
    title: 'Four principles of layout',
    author: CHLOE,
    module: 'DS011-3-1',
    kicker: 'Design Principles',
    tags: ['design', 'layout'],
    steps: ['Contrast', 'Alignment', 'Proximity'],
    points: ['Contrast shows what matters', 'Align to one grid', 'Repeat styles; group related things'],
    ageHours: 69,
  },
  {
    title: 'Classical and operant conditioning',
    author: CHLOE,
    module: 'PY014-3-1',
    kicker: 'Introduction to Psychology',
    tags: ['psychology', 'learning'],
    steps: ['Stimulus', 'Response', 'Reward'],
    points: ['Classical: pair two stimuli', 'Operant: consequences shape behaviour', 'Know one study for each'],
    ageHours: 81,
  },
  {
    title: 'What makes a contract binding',
    author: FARID,
    module: 'LW022-3-2',
    kicker: 'Contract Law',
    tags: ['law', 'contract'],
    steps: ['Offer', 'Acceptance', 'Consideration'],
    points: ['A clear offer', 'Acceptance that mirrors it', 'Consideration and intention to be bound'],
    ageHours: 99,
  },
  {
    title: 'Agenda setting in the news',
    author: FARID,
    module: 'MD019-3-2',
    kicker: 'Media Studies',
    tags: ['media', 'communication'],
    steps: ['Select', 'Frame', 'Repeat'],
    points: ['Media shape what we think about', 'Framing shapes how', 'Test it with one week of headlines'],
    ageHours: 117,
  },
  {
    title: 'The tourism area life cycle',
    author: ARJUN,
    module: 'TH016-3-1',
    kicker: 'Tourism Management',
    tags: ['tourism', 'hospitality'],
    steps: ['Explore', 'Develop', 'Mature'],
    points: ['Butler: six stages', 'Capacity limits growth', 'Then rejuvenation or decline'],
    ageHours: 141,
  },
];

export const FACULTY_NOTES: CorpusNote[] = ROWS.map((r, i) => {
  const k = kit('plain', '16:9');
  return {
    title: r.title,
    author: r.author,
    module: r.module,
    theme: 'plain',
    aspect: '16:9',
    tags: r.tags,
    ageHours: r.ageHours,
    slides: [
      cover(i + 3, i + 1, '16:9', { title: r.title, kicker: r.kicker, steps: r.steps, tilt: 10 }),
      {
        parts: [
          ...k.title('Remember'),
          k.text(ul(...r.points.map(escapeHtml)), 50, 140, 900, 230, 30),
          ...r.steps.flatMap((step, n) => [
            ...k.card(p(escapeHtml(step)), 50 + n * 320, 400, 260, 90, '#e0e7ff', 26, { align: 'center' }),
            ...(n < 2 ? [k.line(314 + n * 320, 433, 52)] : []),
          ]),
        ],
      },
    ],
  };
});

/** Fixed likes from the given peers, spread over each note's life. */
export const facultyEngagement = (peers: Account[]): NoteEngagement[] =>
  FACULTY_NOTES.map((n, i) => ({
    author: n.author,
    title: n.title,
    likes: peers
      .slice(i, i + 4 + ((i * 3) % 7))
      .map((peer, j) => ({ user: peer.email, agoMin: (n.ageHours * 60 * (j + 1)) % (n.ageHours * 60) })),
    comments: [],
  }));
