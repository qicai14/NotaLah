import type { Deck } from '@notalah/shared';
import { COVER_LOOKS, COVER_PALETTES, cover, type CoverText } from './covers';
import type { UatRole } from './data';
import { NOTES, type UatNote } from './notes';
import { type ImageName, kit, type SlideSpec, ul } from './slides';

/**
 * The generated part of the UAT seed (#197): a deterministic corpus of notes and peer engagement in two partitions that
 * share nothing but the three modules. The ranking is tuned on `dev` and reported on `heldout`. Everything below is fixed
 * before any measurement; nothing here may be changed to favour either list. No Math.random and no clock: ages are hour
 * offsets from the moment of seeding.
 */

export type Partition = 'dev' | 'heldout';

export interface Account {
  email: string;
  name: string;
  role: UatRole;
  staffId: string | null;
  /** Defaults to the programme of the UAT accounts. */
  programme?: string;
}

export interface CorpusNote extends UatNote {
  /** Hours between publishing and seeding. */
  ageHours: number;
}

/** What peers did to one note; times are minutes before seeding, never earlier than the note's publish time. */
export interface NoteEngagement {
  author: string;
  title: string;
  likes: { user: string; agoMin: number }[];
  comments: { user: string; body: string; agoMin: number }[];
  superLike?: { user: string; agoMin: number };
}

export interface Corpus {
  /** The partition's four authors: the lecturer first, then three students. */
  authors: Account[];
  /** Students who like and comment; they never author a note. */
  peers: Account[];
  /** The generated notes. In `dev` the showcase notes are not in this list but do get engagement. */
  notes: CorpusNote[];
  engagement: NoteEngagement[];
}

/** The showcase notes, oldest first, six hours apart; the newest is six hours old (the existing scheme). */
export const SHOWCASE: CorpusNote[] = NOTES.map((n, i) => ({ ...n, ageHours: (NOTES.length - i) * 6 }));

const DAY = 24;
const SPAN_DAYS = 42;
const PEERS = 30;
const MODULE_CODES = ['UAT101-3-2', 'UAT102-3-2', 'UAT103-3-2'] as const;
type ModuleCode = (typeof MODULE_CODES)[number];

/** [hashtag, title wording] per module; a few hashtags appear in two modules. */
const SUBJECTS: Record<ModuleCode, [string, string][]> = {
  'UAT101-3-2': [
    ['indexing', 'B-tree indexes'],
    ['joins', 'SQL joins'],
    ['normalisation', 'Normal forms'],
    ['transactions', 'Transactions'],
    ['concurrency', 'Locking and concurrency'],
    ['erd', 'Entity-relationship modelling'],
    ['optimisation', 'Query optimisation'],
    ['views', 'Views and stored procedures'],
    ['nosql', 'Relational versus NoSQL'],
    ['backup', 'Backup and recovery'],
    ['security', 'Database security'],
    ['testing', 'Testing a database'],
  ],
  'UAT102-3-2': [
    ['scheduling', 'CPU scheduling'],
    ['paging', 'Paging and virtual memory'],
    ['deadlock', 'Deadlock'],
    ['threads', 'Threads and processes'],
    ['semaphores', 'Semaphores and mutexes'],
    ['filesystems', 'File systems'],
    ['tcp', 'TCP connections'],
    ['subnet', 'Subnetting'],
    ['dns', 'DNS resolution'],
    ['routing', 'Routing basics'],
    ['firewall', 'Firewalls'],
    ['security', 'Operating system security'],
  ],
  'UAT103-3-2': [
    ['scrum', 'Scrum roles and events'],
    ['kanban', 'Kanban boards'],
    ['user_stories', 'User stories'],
    ['sprint_planning', 'Sprint planning'],
    ['retrospective', 'Retrospectives'],
    ['estimation', 'Story point estimation'],
    ['testing', 'Agile testing'],
    ['ci', 'Continuous integration'],
    ['risk', 'Risk management'],
    ['backlog', 'Backlog refinement'],
    ['velocity', 'Velocity and burndown'],
    ['pair_programming', 'Pair programming'],
  ],
};
const MODULE_TAG: Record<ModuleCode, string> = { 'UAT101-3-2': 'database', 'UAT102-3-2': 'os', 'UAT103-3-2': 'agile' };

interface Spec {
  seed: number;
  /** Title wordings; the two partitions use different ones, so no title repeats across them. */
  titles: ((label: string) => string)[];
  authors: Account[];
  peerPrefix: string;
  notes: number;
  /** Youngest generated note, in hours; the dev notes start after the showcase notes. */
  minAgeHours: number;
}

const student = (email: string, name: string): Account => ({ email, name, role: 'student', staffId: null });

const SPECS: Record<Partition, Spec> = {
  dev: {
    seed: 0x5eed01,
    titles: [(l) => `${l} explained`, (l) => `${l}: revision notes`, (l) => `Worked examples on ${l}`],
    authors: [
      { email: 'aisha@gmail.com', name: 'Dr Aisha Rahman', role: 'lecturer', staffId: 'UATL01' },
      student('daniel@gmail.com', 'Daniel Tan'),
      student('priya@gmail.com', 'Priya Nair'),
      student('weijie@gmail.com', 'Wei Jie Lim'),
    ],
    peerPrefix: 'uat-peer',
    notes: 57,
    minAgeHours: NOTES.length * 6 + 6,
  },
  heldout: {
    seed: 0x5eed02,
    titles: [(l) => `${l} cheat sheet`, (l) => `Understanding ${l}`, (l) => `${l} in practice`],
    authors: [
      { email: 'heldout-lecturer@gmail.com', name: 'Dr Farah Hamid', role: 'lecturer', staffId: 'UATH01' },
      student('heldout-kavin@gmail.com', 'Kavin Raj'),
      student('heldout-meiling@gmail.com', 'Mei Ling Tan'),
      student('heldout-hakim@gmail.com', 'Hakim Yusof'),
    ],
    peerPrefix: 'heldout-peer',
    notes: 60,
    minAgeHours: 6,
  },
};

const COMMENTS = [
  'Clear summary, thanks.',
  'The worked example helped me a lot.',
  'Could you add one more example?',
  'This matches what the lecturer covered in class.',
  'Handy for revision before the test.',
  'I think the second point needs a source.',
  'Good diagrams, easy to follow.',
  'Saved this for the exam.',
];
const THEME_CHOICES: Deck['theme'][] = ['plain', 'lecture', 'revision', 'howto', 'journal', 'midnight'];

/** Small seeded generator (mulberry32). */
function prng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1));
  const pick = <T>(list: readonly T[]): T => list[int(0, list.length - 1)];
  const shuffle = <T>(list: readonly T[]): T[] => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  return { next, int, pick, shuffle };
}

const MODULE_NAME: Record<ModuleCode, string> = {
  'UAT101-3-2': 'Database Systems',
  'UAT102-3-2': 'Operating Systems and Networks',
  'UAT103-3-2': 'Agile Software Development',
};
/** Three diagram labels per subject, in the order of SUBJECTS. */
const STEPS: Record<string, [string, string, string]> = {
  indexing: ['Key', 'Tree', 'Row'],
  joins: ['Match', 'Keep', 'Filter'],
  normalisation: ['1NF', '2NF', '3NF'],
  transactions: ['Begin', 'Change', 'Commit'],
  concurrency: ['Lock', 'Wait', 'Release'],
  erd: ['Entity', 'Relationship', 'Key'],
  optimisation: ['Explain', 'Index', 'Rewrite'],
  views: ['Table', 'View', 'Procedure'],
  nosql: ['Schema', 'Scale', 'Query'],
  backup: ['Copy', 'Log', 'Restore'],
  security: ['Identify', 'Restrict', 'Audit'],
  testing: ['Arrange', 'Act', 'Assert'],
  scheduling: ['Ready', 'Run', 'Wait'],
  paging: ['Page', 'Table', 'Frame'],
  deadlock: ['Hold', 'Wait', 'Cycle'],
  threads: ['Create', 'Share', 'Join'],
  semaphores: ['Wait', 'Enter', 'Signal'],
  filesystems: ['Path', 'Inode', 'Block'],
  tcp: ['SYN', 'SYN-ACK', 'ACK'],
  subnet: ['Prefix', 'Mask', 'Hosts'],
  dns: ['Resolver', 'Root', 'Answer'],
  routing: ['Packet', 'Table', 'Next hop'],
  firewall: ['Rule', 'Match', 'Block'],
  scrum: ['Plan', 'Sprint', 'Review'],
  kanban: ['To do', 'Doing', 'Done'],
  user_stories: ['Role', 'Goal', 'Benefit'],
  sprint_planning: ['Goal', 'Capacity', 'Tasks'],
  retrospective: ['Keep', 'Drop', 'Try'],
  estimation: ['Compare', 'Vote', 'Agree'],
  ci: ['Commit', 'Build', 'Test'],
  risk: ['Identify', 'Rate', 'Respond'],
  backlog: ['Refine', 'Order', 'Pick'],
  velocity: ['Points', 'Sprint', 'Trend'],
  pair_programming: ['Driver', 'Navigator', 'Swap'],
};
/** The subjects that have artwork in `assets/`. */
const ART: Partial<Record<string, ImageName>> = {
  indexing: 'btree-index',
  joins: 'join-tables',
  erd: 'er-diagram',
  transactions: 'transfer',
  paging: 'paging',
  tcp: 'handshake',
  subnet: 'subnet',
  threads: 'threads',
  scheduling: 'cpu-queue',
  scrum: 'scrum-cycle',
  kanban: 'kanban',
  testing: 'test-pyramid',
  risk: 'risk-trend',
  user_stories: 'persona',
};

/** A cover and one bullet slide; each of 64 notes in a row gets its own pair of cover look and palette. */
function simpleSlides(
  n: number,
  text: CoverText,
  label: string,
  theme: Deck['theme'],
  aspect: Deck['aspect'],
): SlideSpec[] {
  const k = kit(theme, aspect);
  const look = n % COVER_LOOKS;
  const palette = (Math.floor(n / COVER_LOOKS) + look * 3) % COVER_PALETTES;
  return [
    cover(look, palette, aspect, text),
    {
      parts: [
        ...k.title(label),
        k.text(
          ul('The core idea in one sentence', 'A worked example', 'The mistake to avoid in the exam'),
          k.m,
          aspect === '16:9' ? 150 : 230,
          k.W,
          300,
          30,
        ),
      ],
    },
  ];
}

const pad = (n: number) => String(n).padStart(2, '0');

/** The partition's generated notes, peers and engagement. The same partition always gives the same result. */
export function corpus(partition: Partition): Corpus {
  const spec = SPECS[partition];
  const rng = prng(spec.seed);
  const [lecturer, ...students] = spec.authors;
  const peers = Array.from({ length: PEERS }, (_, i) =>
    student(
      `${spec.peerPrefix}${pad(i + 1)}@gmail.com`,
      `${partition === 'dev' ? 'UAT' : 'Heldout'} Peer ${pad(i + 1)}`,
    ),
  );

  // Every (subject, wording) pair of a module once, in a seeded order, so a title never repeats.
  const combos = Object.fromEntries(
    MODULE_CODES.map((m) => [
      m,
      rng.shuffle(SUBJECTS[m].flatMap((s) => spec.titles.map((t) => ({ subject: s, wording: t })))),
    ]),
  ) as Record<ModuleCode, { subject: [string, string]; wording: (typeof spec.titles)[number] }[]>;

  const notes: CorpusNote[] = Array.from({ length: spec.notes }, (_, i) => {
    const module = MODULE_CODES[i % MODULE_CODES.length];
    const { subject, wording } = combos[module].pop()!;
    const others = SUBJECTS[module].filter((s) => s !== subject);
    const tags = [
      subject[0],
      ...rng
        .shuffle(others)
        .slice(0, rng.int(0, 2))
        .map((s) => s[0]),
    ];
    if (rng.next() < 1 / 3) tags.push(MODULE_TAG[module]);
    const title = wording(subject[1]);
    const theme = rng.pick(THEME_CHOICES);
    const aspect: Deck['aspect'] = rng.next() < 0.92 ? '16:9' : '4:5';
    return {
      title,
      author: (rng.next() < 0.2 ? lecturer : rng.pick(students)).email,
      module,
      theme,
      aspect,
      tags: [...new Set(tags)],
      slides: simpleSlides(
        i,
        {
          title,
          kicker: MODULE_NAME[module],
          steps: STEPS[subject[0]],
          ...(ART[subject[0]] ? { image: { name: ART[subject[0]]!, alt: `Diagram: ${subject[1]}` } } : {}),
        },
        subject[1],
        theme,
        aspect,
      ),
      ageHours: rng.int(spec.minAgeHours, SPAN_DAYS * DAY),
    };
  });

  const people = [...spec.authors, ...peers];
  const engagement = [...(partition === 'dev' ? SHOWCASE : []), ...notes]
    .filter((n) => !n.hidden)
    .map((n): NoteEngagement => {
      const minutes = n.ageHours * 60;
      const ago = () => rng.int(0, minutes);
      const others = rng.shuffle(people.filter((a) => a.email !== n.author));
      const draw = rng.next();
      const likes = draw < 0.7 ? rng.int(0, 5) : draw < 0.9 ? rng.int(6, 9) : rng.int(10, 30);
      const comments = Math.floor(rng.next() ** 2 * 7);
      const superLiked = n.author !== lecturer.email && rng.next() < 0.1;
      return {
        author: n.author,
        title: n.title,
        likes: others.slice(0, likes).map((a) => ({ user: a.email, agoMin: ago() })),
        comments: Array.from({ length: comments }, () => ({
          user: rng.pick(others).email,
          body: rng.pick(COMMENTS),
          agoMin: ago(),
        })),
        ...(superLiked ? { superLike: { user: lecturer.email, agoMin: ago() } } : {}),
      };
    });

  return { authors: spec.authors, peers, notes, engagement };
}
