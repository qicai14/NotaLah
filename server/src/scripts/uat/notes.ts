import type { Deck } from '@notalah/shared';
import { cover, type CoverText } from './covers';
import { b, c, gradient, i, kit, mono, ol, p, quote, s, type SlideSpec, solid, tinted, u, ul } from './slides';

/**
 * The seeded notes (#186): mostly 16:9 landscape with a few 4:5 portrait ones, each showing part of what the editor can
 * do (themes, colour and gradient backgrounds, text formatting, shapes, lines, tables, code and bundled images).
 */

const L = 'aisha@gmail.com';
const S1 = 'daniel@gmail.com';
const S2 = 'priya@gmail.com';
const S3 = 'weijie@gmail.com';
const [DB, OS, AG] = ['UAT101-3-2', 'UAT102-3-2', 'UAT103-3-2'] as const;
const WHITE = '#ffffff';
const INK = '#111827';

export interface UatNote {
  title: string;
  author: string;
  module: string;
  theme: Deck['theme'];
  aspect: Deck['aspect'];
  tags: string[];
  slides: SlideSpec[];
  /** Hidden by moderation: the admin's suspend step targets its author. */
  hidden?: true;
}

function normalisation(): UatNote {
  const k = kit('lecture', '16:9');
  const RED = '#b91c1c';
  const GREEN = '#166534';
  return {
    title: 'Database normalisation in 3 steps',
    author: L,
    module: DB,
    theme: 'lecture',
    aspect: '16:9',
    tags: ['uat', 'database', 'normalisation'],
    slides: [
      {
        bg: { cover: 'cover', overlay: '#0b102699' },
        parts: [
          k.text(p('DATABASE SYSTEMS · WEEK 5'), 60, 120, 880, 34, 22, {
            color: '#fde68a',
            letterSpacing: 4,
            weight: 700,
          }),
          k.text(p('Database normalisation'), 60, 168, 880, 80, 58, {
            color: WHITE,
            shadow: { x: 0, y: 3, blur: 12, color: '#00000080' },
          }),
          k.text(p(`From messy tables to ${b('third normal form')}`), 60, 262, 880, 44, 28, { color: WHITE }),
          k.shape('rect', 60, 330, 140, 8, '#fbbf24', { radius: 4 }),
          k.text(p(i('Dr Aisha Rahman')), 60, 460, 880, 36, 22, { color: WHITE }),
        ],
      },
      {
        notes: 'Ask the class for an example of an update anomaly before showing the card.',
        parts: [
          ...k.title('Why normalise?'),
          k.text(
            ul(
              `Remove ${b('duplicated facts')}`,
              `Avoid ${c(RED, 'update')}, ${c(RED, 'insert')} and ${c(RED, 'removal')} anomalies`,
              `Keep ${u('one fact in one place')}`,
            ),
            50,
            140,
            500,
            250,
            27,
          ),
          ...k.card(
            p(
              `${b('Rule of thumb')}<br>Every non-key column depends on the key, the whole key, and nothing but the key.`,
            ),
            580,
            140,
            370,
            240,
            '#1e2a78',
            25,
            {
              color: WHITE,
              align: 'center',
            },
          ),
          k.text(quote(i('If you change a fact twice, your design is asking for help.')), 50, 440, 900, 60, 22),
        ],
      },
      {
        parts: [
          ...k.title('First to third normal form'),
          ...[
            ['1NF', 'Atomic values, no repeating groups', '#dbe2ff'],
            ['2NF', 'No partial dependency on a composite key', '#c7d2fe'],
            ['3NF', 'No transitive dependency between non-key columns', '#a5b4fc'],
          ].flatMap(([name, rule, fill], n) => [
            ...k.card(p(b(name)) + p(rule), 50 + n * 320, 170, 260, 260, fill, 26, { align: 'center', color: INK }),
            ...(n < 2 ? [k.line(314 + n * 320, 288, 52)] : []),
          ]),
          k.text(p(`Each step ${b('keeps')} the rules of the one before it.`), 50, 465, 900, 40, 23, {
            align: 'center',
          }),
        ],
      },
      {
        parts: [
          ...k.title('Worked example'),
          k.text(p(`${mono('ORDER(order_id, customer_id, customer_name)')}`), 50, 130, 900, 40, 22),
          k.text(
            ul(
              `${mono('customer_name')} depends on ${mono('customer_id')}, ${c(RED, b('not the key'))}`,
              `Split it into ${c(GREEN, b('CUSTOMER'))} and ${c(GREEN, b('ORDER'))}`,
              `${s('One wide table')} → two narrow ones`,
            ),
            50,
            220,
            450,
            300,
            24,
          ),
          k.image('er-diagram', 530, 190, 420, 'ER diagram: one customer places many orders'),
        ],
      },
    ],
  };
}

function joins(): UatNote {
  const k = kit('howto', '16:9');
  return {
    title: 'SQL joins cheat sheet',
    author: L,
    module: DB,
    theme: 'howto',
    aspect: '16:9',
    tags: ['uat', 'database', 'sql'],
    slides: tinted(gradient('#ecfdf5', '#d1fae5', 150), [
      {
        parts: [
          ...k.title('INNER and LEFT JOIN'),
          k.text(
            ul(
              `${b('INNER')} keeps only matching rows`,
              `${b('LEFT')} keeps every left row, ${mono('NULL')} when no match`,
              `Filter on the right table in ${mono('ON')}, not ${mono('WHERE')}`,
            ),
            50,
            135,
            430,
            330,
            24,
          ),
          k.code(
            'SELECT s.name, m.mod_name\nFROM student s\nLEFT JOIN module m\n  ON m.id = s.module_id\nORDER BY s.name;',
            'sql',
            500,
            135,
            450,
            250,
            21,
          ),
          k.shape('ellipse', 590, 410, 120, 110, '#0b7a4b', { opacity: 0.75 }),
          k.shape('ellipse', 670, 410, 120, 110, '#2563eb', { opacity: 0.55 }),
          k.text(p('student'), 480, 448, 105, 30, 20, { align: 'right' }),
          k.text(p('module'), 805, 448, 120, 30, 20),
        ],
      },
      {
        parts: [
          ...k.title('Choosing a join'),
          k.table(
            [
              ['You need', 'Use', 'Unmatched rows'],
              ['Every customer, even without orders', 'LEFT JOIN', 'Kept with NULL'],
              ['Only customers who ordered', 'INNER JOIN', 'Left out'],
              ['Everything from both sides', 'FULL OUTER JOIN', 'Kept with NULL'],
            ],
            50,
            140,
            900,
            270,
            23,
          ),
          ...k.card(p(`${b('Tip:')} check row counts before and after every join.`), 50, 440, 900, 76, '#0b4f3a', 24, {
            color: WHITE,
            align: 'center',
          }),
        ],
      },
      {
        parts: [
          ...k.title('Tables that join'),
          k.image(
            'join-tables',
            50,
            130,
            530,
            'A student table linked to a module table, one student without a module',
          ),
          k.text(
            ul(`The ${b('foreign key')} is the link`, `In a ${mono('LEFT JOIN')}, no match means ${mono('NULL')}`),
            610,
            180,
            340,
            260,
            26,
          ),
        ],
      },
    ]),
  };
}

function acid(): UatNote {
  const k = kit('revision', '16:9');
  const AMBER = '#92400e';
  return {
    title: 'Transactions and ACID',
    author: S1,
    module: DB,
    theme: 'revision',
    aspect: '16:9',
    tags: ['uat', 'database', 'transactions'],
    slides: [
      {
        bg: gradient('#fff8e1', '#fde68a', 145),
        parts: [
          ...k.title('ACID in one line each'),
          ...[
            ['Atomicity', 'All or nothing'],
            ['Consistency', 'Constraints always hold'],
            ['Isolation', 'Concurrent work does not interfere'],
            ['Durability', 'Committed data survives a crash'],
          ].flatMap(([name, line], n) =>
            k.card(
              p(c(AMBER, b(name))) + p(line),
              50 + (n % 2) * 460,
              135 + Math.floor(n / 2) * 200,
              440,
              180,
              WHITE,
              27,
              { align: 'center' },
            ),
          ),
        ],
      },
      {
        parts: [
          ...k.title('Deadlock'),
          k.shape('ellipse', 80, 190, 170, 170, '#d97706'),
          k.text(p(b('T1')), 80, 250, 170, 50, 34, { align: 'center', color: INK }),
          k.shape('ellipse', 390, 190, 170, 170, '#fbbf24'),
          k.text(p(b('T2')), 390, 250, 170, 50, 34, { align: 'center', color: INK }),
          k.line(255, 218, 130),
          k.line(255, 316, 130, { rotation: 180 }),
          k.text(p('waits for'), 255, 180, 130, 30, 19, { align: 'center' }),
          k.text(p('waits for'), 255, 352, 130, 30, 19, { align: 'center' }),
          k.text(
            ol(
              `Two transactions each ${b('wait for the other')}`,
              `Detect with a ${i('wait-for graph')}`,
              `Prevent by locking in a ${u('fixed order')}`,
            ),
            600,
            160,
            350,
            320,
            25,
          ),
        ],
      },
      {
        bg: solid('#fff7ed'),
        parts: [
          ...k.title('A transfer as a timeline'),
          k.image('transfer', 280, 115, 440, 'RM 100 moving from account A to account B'),
          k.line(70, 468, 860, { stroke: '#92400e', strokeWidth: 6 }),
          ...['BEGIN', 'Debit A', 'Credit B', 'COMMIT'].flatMap((step, n) => [
            k.shape('ellipse', 90 + n * 255, 462, 36, 36, n === 3 ? '#166534' : '#d97706'),
            k.text(p(b(step)), 48 + n * 255, 510, 120, 30, 20, { align: 'center' }),
          ]),
        ],
      },
    ],
  };
}

function indexes(): UatNote {
  const k = kit('plain', '16:9');
  const BLUE = '#1d4ed8';
  return {
    title: 'Indexes and query speed',
    author: S2,
    module: DB,
    theme: 'plain',
    aspect: '16:9',
    tags: ['uat', 'database', 'index'],
    slides: tinted(gradient('#ffffff', '#e0f2fe', 180), [
      {
        parts: [
          ...k.title('What an index does'),
          k.image('btree-index', 50, 130, 520, 'B-tree index with a root node, three child nodes and the rows below'),
          k.text(
            ul(
              `A ${c(BLUE, b('sorted lookup structure'))} beside the table`,
              'Turns a full scan into a tree search',
              `Costs ${b('space')} and slows ${b('writes')}`,
            ),
            600,
            160,
            350,
            340,
            25,
          ),
        ],
      },
      {
        parts: [
          ...k.title('When to add one'),
          k.text(
            ul(
              `Columns in ${mono('WHERE')}, ${mono('JOIN')} and ${mono('ORDER BY')}`,
              'High selectivity columns first',
              `Check the plan with ${mono('EXPLAIN')}`,
            ),
            50,
            135,
            900,
            180,
            26,
          ),
          k.code(
            'CREATE INDEX idx_post_author ON post (author_id);\n\nEXPLAIN SELECT * FROM post\nWHERE author_id = 7;',
            'sql',
            50,
            330,
            900,
            195,
            22,
          ),
        ],
      },
    ]),
  };
}

function scheduling(): UatNote {
  const k = kit('lecture', '16:9');
  const bar = (label: string, x: number, w: number, y: number, fill: string) => [
    k.shape('rect', x, y, w, 62, fill, { radius: 6 }),
    k.text(p(b(label)), x, y + 15, w, 32, 21, { align: 'center', color: INK }),
  ];
  return {
    title: 'Process scheduling algorithms',
    author: L,
    module: OS,
    theme: 'lecture',
    aspect: '16:9',
    tags: ['uat', 'os', 'scheduling'],
    slides: tinted(gradient('#f5f3ff', '#e0e7ff', 180), [
      {
        bg: gradient('#1e2a78', '#4338ca', 120),
        parts: [
          k.text(p('Why schedule?'), 60, 130, 880, 76, 54, { color: WHITE, align: 'center' }),
          k.text(p('Many processes share few CPU cores'), 60, 240, 880, 44, 28, { color: WHITE, align: 'center' }),
          ...['Throughput', 'Fairness', 'Low response time'].flatMap((goal, n) =>
            k.card(p(b(goal)), 80 + n * 290, 345, 260, 80, WHITE, 23, { align: 'center', color: '#1e2a78' }),
          ),
        ],
      },
      {
        parts: [
          ...k.title('Common algorithms'),
          k.table(
            [
              ['Algorithm', 'Strength', 'Weakness'],
              ['FCFS', 'Simple', 'Convoy effect'],
              ['SJF', 'Best average wait', 'Needs run times'],
              ['Round robin', 'Fair', 'Depends on the time quantum'],
              ['Priority', 'Urgent work first', 'Starvation'],
            ],
            50,
            140,
            900,
            350,
            24,
          ),
        ],
      },
      {
        parts: [
          ...k.title('Worked example'),
          k.text(
            p(`${b('P1')} = 6 ms, ${b('P2')} = 3 ms, ${b('P3')} = 1 ms, all arrive at time 0`),
            50,
            130,
            900,
            36,
            23,
          ),
          k.text(p(b('FCFS')), 50, 205, 90, 32, 24),
          ...bar('P1', 150, 468, 190, '#a5b4fc'),
          ...bar('P2', 620, 232, 190, '#fcd34d'),
          ...bar('P3', 854, 78, 190, '#86efac'),
          k.text(p('Average wait = (0 + 6 + 9) / 3 = 5.0 ms'), 150, 262, 800, 32, 21),
          k.text(p(b('SJF')), 50, 365, 90, 32, 24),
          ...bar('P3', 150, 78, 350, '#86efac'),
          ...bar('P2', 230, 232, 350, '#fcd34d'),
          ...bar('P1', 464, 468, 350, '#a5b4fc'),
          k.text(p(`Average wait = (0 + 1 + 4) / 3 = ${c('#166534', b('1.7 ms'))}`), 150, 422, 800, 32, 21),
        ],
      },
      {
        parts: [
          ...k.title('Process states'),
          ...[
            ['New', 50, 150],
            ['Ready', 200, 150],
            ['Running', 350, 150],
            ['Waiting', 200, 320],
            ['Done', 350, 420],
          ].flatMap(([label, x, y]) =>
            k.card(p(b(String(label))), Number(x), Number(y), 120, 70, '#c7d2fe', 20, { align: 'center', color: INK }),
          ),
          k.line(172, 173, 26),
          k.line(322, 173, 26),
          // A preempted process goes back to Ready; a blocked one waits, wakes to Ready; a finished one exits.
          k.line(260, 125, 150, { rotation: 180 }),
          k.line(277, 258, 122, { rotation: 128 }),
          k.line(212, 258, 96, { rotation: 270 }),
          k.line(342, 308, 196, { rotation: 90 }),
          k.text(p('admit, dispatch, preempt (above), block, wake up, exit'), 30, 505, 460, 30, 19, {
            align: 'center',
          }),
          k.image('cpu-queue', 550, 150, 400, 'Three processes in the ready queue before one CPU'),
        ],
      },
    ]),
  };
}

function paging(): UatNote {
  const k = kit('revision', '4:5');
  const AMBER = '#92400e';
  return {
    title: 'Virtual memory and paging',
    author: S3,
    module: OS,
    theme: 'revision',
    aspect: '4:5',
    tags: ['uat', 'os', 'memory'],
    slides: tinted(gradient('#fff7ed', '#ffedd5', 180), [
      {
        parts: [
          ...k.title('Paging basics'),
          k.image('paging', 70, 220, 860, 'Four pages mapped through a page table to four frames'),
          ...k.card(
            ul(
              `Memory split into fixed-size ${b('pages')} and ${b('frames')}`,
              `The ${c(AMBER, b('page table'))} maps pages to frames`,
              `A ${b('TLB')} caches recent translations`,
            ),
            70,
            900,
            860,
            280,
            WHITE,
            34,
          ),
        ],
      },
      {
        parts: [
          ...k.title('Page faults'),
          ...['Page not in memory', 'Trap to the OS', 'Load it from disk', 'Restart the instruction'].flatMap(
            (step, n) => [
              k.shape('rect', 170, 220 + n * 170, 660, 110, n % 2 ? WHITE : '#fde68a', { radius: 18 }),
              k.text(p(b(`${n + 1}. ${step}`)), 170, 252 + n * 170, 660, 50, 34, { align: 'center' }),
              ...(n < 3 ? [k.line(470, 348 + n * 170, 60, { rotation: 90 })] : []),
            ],
          ),
          k.text(p(`Memory full? Evict a page: ${b('FIFO')} or ${b('LRU')}.`), 70, 970, 860, 60, 34, {
            align: 'center',
          }),
        ],
      },
    ]),
  };
}

function tcpUdp(): UatNote {
  const k = kit('howto', '16:9');
  return {
    title: 'TCP versus UDP',
    author: S1,
    module: OS,
    theme: 'howto',
    aspect: '16:9',
    tags: ['uat', 'network', 'protocol'],
    slides: tinted(gradient('#ecfeff', '#cffafe', 135), [
      {
        parts: [
          ...k.title('TCP'),
          k.text(
            ul(
              `Connection set up with a ${b('three-way handshake')}`,
              `${b('Ordered')} and ${b('reliable')}, retransmits lost packets`,
              'Used for web pages and email',
            ),
            50,
            140,
            400,
            360,
            26,
          ),
          k.image('handshake', 480, 130, 470, 'Three-way handshake: SYN, SYN-ACK, ACK'),
        ],
      },
      {
        parts: [
          ...k.title('UDP'),
          ...k.card(
            p(b('TCP')) + ul('Connection first', 'Delivery guaranteed', 'More overhead'),
            50,
            140,
            430,
            250,
            WHITE,
            26,
          ),
          ...k.card(
            p(b('UDP')) + ul('No connection', 'No delivery guarantee', 'Low overhead and latency'),
            520,
            140,
            430,
            250,
            '#0b4f3a',
            26,
            { color: WHITE },
          ),
          k.text(p(`Pick UDP for ${b('streaming')}, ${b('DNS')} and ${b('games')}.`), 50, 430, 900, 44, 28, {
            align: 'center',
          }),
        ],
      },
      {
        parts: [
          ...k.title('Where they sit'),
          ...[
            ['Application: HTTP, DNS, SMTP', '#0b4f3a'],
            ['', ''],
            ['Internet: IP addressing and routing', '#155e75'],
            ['Link: Ethernet and Wi-Fi', '#334155'],
          ].flatMap(([label, fill], n) =>
            label ? k.card(p(b(label)), 150, 135 + n * 100, 700, 84, fill, 24, { align: 'center', color: WHITE }) : [],
          ),
          ...k.card(p(b('Transport: TCP')), 150, 235, 342, 84, '#0b7a4b', 24, { align: 'center', color: WHITE }),
          ...k.card(p(b('Transport: UDP')), 508, 235, 342, 84, '#1d4ed8', 24, { align: 'center', color: WHITE }),
          k.line(-70, 321, 330, { rotation: 90 }),
          k.text(p('send'), 20, 500, 150, 30, 19, { align: 'center' }),
        ],
      },
    ]),
  };
}

function subnetting(): UatNote {
  const k = kit('journal', '16:9');
  const ROSE = '#9f1239';
  return {
    title: 'Subnetting made simple',
    author: S2,
    module: OS,
    theme: 'journal',
    aspect: '16:9',
    tags: ['uat', 'network', 'subnet'],
    slides: [
      {
        parts: [
          ...k.title('Reading a prefix'),
          k.text(
            ul(
              `${mono('192.168.1.0/24')} means ${b('24 network bits')}`,
              `${b('8 host bits')} give 256 addresses`,
              `Usable hosts = 256 - 2 = ${c(ROSE, b('254'))}`,
            ),
            50,
            140,
            420,
            340,
            26,
          ),
          k.image('subnet', 500, 130, 450, 'A /24 network split into four /26 subnets of 62 hosts'),
        ],
      },
      {
        bg: gradient('#fbf5ee', '#f5e1e7', 160),
        parts: [
          ...k.title('Splitting a network'),
          k.table(
            [
              ['Prefix', 'Subnets of a /24', 'Usable hosts each', 'Mask'],
              ['/25', '2', '126', '255.255.255.128'],
              ['/26', '4', '62', '255.255.255.192'],
              ['/27', '8', '30', '255.255.255.224'],
              ['/28', '16', '14', '255.255.255.240'],
            ],
            50,
            140,
            900,
            300,
            23,
          ),
          k.text(p(i('Borrow bits from the host part: each borrowed bit doubles the subnets.')), 50, 475, 900, 36, 22, {
            align: 'center',
          }),
        ],
      },
    ],
  };
}

function threads(): UatNote {
  const k = kit('midnight', '16:9');
  const PINK = '#f9a8d4';
  const MINT = '#86efac';
  return {
    title: 'Threads and race conditions',
    author: L,
    module: OS,
    theme: 'midnight',
    aspect: '16:9',
    tags: ['uat', 'os', 'concurrency'],
    slides: [
      {
        parts: [
          ...k.title('A race condition'),
          k.text(
            ul(
              `Two threads update ${c(PINK, b('shared data'))} at once`,
              'The result depends on timing',
              `${mono('counter++')} is read, add, write: ${u('not atomic')}`,
            ),
            50,
            150,
            420,
            340,
            26,
          ),
          k.image('threads', 500, 130, 450, 'Thread A and thread B both reading and writing one counter'),
        ],
      },
      {
        parts: [
          ...k.title('Fixes'),
          k.text(
            ol(
              `${b('Mutex')}: one thread in the critical section`,
              `${b('Atomic operations')} for simple counters`,
              `Prefer ${c(MINT, 'immutable data')} where possible`,
            ),
            50,
            135,
            900,
            170,
            26,
          ),
          k.code(
            'lock = threading.Lock()\n\ndef add_one():\n    global counter\n    with lock:\n        counter += 1',
            'python',
            50,
            315,
            900,
            225,
            22,
          ),
        ],
      },
    ],
  };
}

function scrum(): UatNote {
  const k = kit('lecture', '16:9');
  return {
    title: 'Scrum roles and events',
    author: L,
    module: AG,
    theme: 'lecture',
    aspect: '16:9',
    tags: ['uat', 'agile', 'scrum'],
    slides: tinted(gradient('#faf5ff', '#ede9fe', 120), [
      {
        parts: [
          ...k.title('Three roles', { align: 'center' }),
          ...[
            ['Product Owner', 'Value and backlog order', '#1e2a78'],
            ['Scrum Master', 'Removes impediments', '#0b4f3a'],
            ['Developers', 'Build the increment', '#7c2d12'],
          ].flatMap(([role, duty, fill], n) => [
            k.shape('ellipse', 140 + n * 300, 140, 120, 120, fill),
            k.text(p(b(role.slice(0, 1))), 140 + n * 300, 170, 120, 60, 44, { align: 'center', color: WHITE }),
            ...k.card(p(b(role)) + p(duty), 70 + n * 300, 290, 260, 180, WHITE, 24, { align: 'center' }),
          ]),
        ],
      },
      {
        parts: [
          ...k.title('Five events'),
          k.image('scrum-cycle', 500, 130, 450, 'Sprint cycle: planning, daily scrum, review and retrospective'),
          k.text(
            ol(
              b('Sprint'),
              'Sprint Planning',
              `Daily Scrum ${i('(15 minutes)')}`,
              `Sprint Review shows the ${b('increment')}`,
              `Retrospective improves ${b('the way of working')}`,
            ),
            50,
            140,
            420,
            380,
            26,
          ),
        ],
      },
    ]),
  };
}

function stories(): UatNote {
  const k = kit('howto', '4:5');
  const GREEN = '#0b5d3a';
  return {
    title: 'Writing good user stories',
    author: S3,
    module: AG,
    theme: 'howto',
    aspect: '4:5',
    tags: ['uat', 'agile', 'requirements'],
    slides: tinted(gradient('#f0fdf4', '#fef9c3', 180), [
      {
        parts: [
          ...k.title('The template'),
          ...k.card(
            p(
              `As a ${c(GREEN, b('(role)'))},<br>I want ${c(GREEN, b('(goal)'))},<br>so that ${c(GREEN, b('(benefit)'))}.`,
            ),
            70,
            230,
            860,
            320,
            WHITE,
            50,
            { align: 'center', font: 'lora', color: INK },
          ),
          k.text(
            ul(
              'Keep each story small and testable',
              `Check with ${b('INVEST')}: independent, negotiable, valuable, estimable, small, testable`,
            ),
            70,
            640,
            860,
            420,
            38,
          ),
        ],
      },
      {
        parts: [
          ...k.title('Acceptance criteria'),
          ...[
            ['Given', 'a signed-in student'],
            ['When', 'they publish a note'],
            ['Then', 'it appears in the feed'],
          ].flatMap(([word, rest], n) =>
            k.card(p(b(word)) + p(rest), 70, 230 + n * 230, 860, 190, ['#0b4f3a', '#0b7a4b', '#166534'][n], 40, {
              color: WHITE,
              align: 'center',
            }),
          ),
          k.text(p('Two to five criteria per story. They become the test cases.'), 70, 950, 860, 120, 36, {
            align: 'center',
          }),
        ],
      },
      {
        parts: [
          ...k.title('Who is it for?'),
          k.image('persona', 70, 220, 860, 'Persona card: Mei, a second-year student who wants short visual notes'),
          ...k.card(
            p(`As ${b('Mei')}, I want to ${u('search by module')}, so that I find revision notes fast.`),
            70,
            920,
            860,
            230,
            WHITE,
            40,
            { align: 'center' },
          ),
        ],
      },
    ]),
  };
}

function sprintPlanning(): UatNote {
  const k = kit('plain', '4:5');
  const list = (heading: string, rows: string[]) => [
    ...k.title(heading),
    ...rows.flatMap((row, n) => [
      k.shape('rect', 70, 250 + n * 190, 90, 90, '#2b37e3', { radius: 20 }),
      k.text(p('✓'), 70, 258 + n * 190, 90, 74, 50, { align: 'center', color: WHITE }),
      k.text(p(row), 200, 255 + n * 190, 730, 110, 38),
    ]),
  ];
  return {
    title: 'Sprint planning checklist',
    author: S1,
    module: AG,
    theme: 'plain',
    aspect: '4:5',
    tags: ['uat', 'agile', 'sprint'],
    slides: tinted(solid('#f8fafc'), [
      {
        parts: [
          ...list('Before the meeting', [
            `Backlog ${b('refined and ordered')}`,
            `Team ${b('capacity')} known`,
            `Sprint ${b('goal')} drafted`,
          ]),
        ],
      },
      {
        bg: solid('#dbeafe'),
        parts: [
          ...list('In the meeting', [
            'Pick stories that fit the capacity',
            'Break them into tasks',
            'Agree a definition of done',
          ]),
        ],
      },
      {
        bg: gradient('#e2e8f0', '#f8fafc', 180),
        parts: [
          ...k.title('The sprint board'),
          k.image('kanban', 70, 220, 860, 'Kanban board with To do, Doing and Done columns'),
          ...['Plan', 'Build', 'Review'].flatMap((step, n) => [
            ...k.card(p(b(step)), 70 + n * 320, 970, 220, 110, '#1e2a78', 34, { align: 'center', color: WHITE }),
            ...(n < 2 ? [k.line(297 + n * 320, 1013, 86)] : []),
          ]),
        ],
      },
    ]),
  };
}

function testingLevels(): UatNote {
  const k = kit('revision', '16:9');
  return {
    title: 'Testing levels at a glance',
    author: S2,
    module: AG,
    theme: 'revision',
    aspect: '16:9',
    tags: ['uat', 'testing', 'quality'],
    slides: tinted(gradient('#f7fee7', '#ecfccb', 160), [
      {
        parts: [
          ...k.title('The pyramid'),
          k.image('test-pyramid', 50, 130, 520, 'Testing pyramid: unit tests below integration and end-to-end tests'),
          k.text(
            ul(
              `Many ${b('unit tests')}: fast and cheap`,
              `Fewer ${b('integration tests')}`,
              `Few ${b('end-to-end tests')}: slow, high value`,
            ),
            600,
            160,
            350,
            320,
            25,
          ),
        ],
      },
      {
        parts: [
          ...k.title('Acceptance testing'),
          k.text(
            p(
              'Done by real users on real tasks. It checks that the system meets the need, not only the specification.',
            ),
            50,
            140,
            430,
            220,
            25,
            { align: 'justify' },
          ),
          k.code(
            'Task: find a revision note\n\nGiven I am signed in\nWhen I search my module code\nThen I open a note in under\n     one minute',
            'plaintext',
            500,
            135,
            450,
            245,
            19,
          ),
          ...k.card(
            p(`Record ${b('task time')}, ${b('errors')} and a ${b('SUS score')}`),
            50,
            400,
            900,
            100,
            '#fde68a',
            28,
            {
              align: 'center',
            },
          ),
        ],
      },
      {
        parts: [
          ...k.title('Red, green, refactor'),
          ...k.card(p(b('Red')) + p('failing test'), 400, 125, 200, 100, '#991b1b', 22, {
            align: 'center',
            color: WHITE,
          }),
          ...k.card(p(b('Green')) + p('make it pass'), 650, 380, 200, 100, '#166534', 22, {
            align: 'center',
            color: WHITE,
          }),
          ...k.card(p(b('Refactor')) + p('tidy the code'), 150, 380, 200, 100, '#1e3a8a', 22, {
            align: 'center',
            color: WHITE,
          }),
          k.line(560, 290, 170, { rotation: 50 }),
          k.line(405, 418, 190, { rotation: 180 }),
          k.line(270, 290, 170, { rotation: 310 }),
          k.text(p(i('Repeat in small steps')), 350, 310, 300, 36, 23, { align: 'center' }),
        ],
      },
    ]),
  };
}

function risk(): UatNote {
  const k = kit('journal', '16:9');
  const cell = (x: number, y: number, fill: string, label: string) => [
    k.shape('rect', x, y, 150, 120, fill, { radius: 10 }),
    k.text(p(b(label)), x, y + 44, 150, 32, 21, { align: 'center', color: INK }),
  ];
  return {
    title: 'Risk management basics',
    author: L,
    module: AG,
    theme: 'journal',
    aspect: '16:9',
    tags: ['uat', 'project', 'risk'],
    slides: tinted(gradient('#fdf2f8', '#fce7f3', 135), [
      {
        parts: [
          ...k.title('Identify and rate'),
          k.text(
            ol(
              'List what could go wrong',
              `Rate ${b('likelihood')} and ${b('impact')}`,
              `Rank by ${i('exposure = likelihood × impact')}`,
            ),
            50,
            150,
            440,
            330,
            27,
          ),
          ...cell(580, 160, '#fde68a', 'Watch'),
          ...cell(740, 160, '#fca5a5', 'Act now'),
          ...cell(580, 290, '#bbf7d0', 'Accept'),
          ...cell(740, 290, '#fde68a', 'Plan'),
          k.text(p('Impact →'), 580, 425, 310, 32, 20, { align: 'center' }),
          k.text(p('Likelihood →'), 430, 270, 240, 32, 20, { align: 'center', rotation: 270 }),
        ],
      },
      {
        parts: [
          ...k.title('Respond'),
          ...['Avoid', 'Reduce', 'Transfer', 'Accept'].flatMap((word, n) => [
            k.shape('diamond', 60 + n * 230, 150, 190, 190, ['#9f1239', '#b4475f', '#7c2d12', '#5b1a32'][n]),
            k.text(p(b(word)), 60 + n * 230, 229, 190, 32, 23, { align: 'center', color: WHITE }),
          ]),
          k.text(ul(`Assign an ${b('owner')} to each risk`, `Review ${u('every sprint')}`), 50, 385, 900, 130, 26),
        ],
      },
      {
        parts: [
          ...k.title('Watch the trend'),
          k.image('risk-trend', 50, 130, 530, 'Line chart of risk exposure falling across five sprints'),
          ...k.card(p(b('Falling line')) + p('Responses are working.'), 610, 160, 340, 130, WHITE, 23),
          ...k.card(p(b('Rising line')) + p('Raise it at the review.'), 610, 320, 340, 130, WHITE, 23),
        ],
      },
    ]),
  };
}

function copiedAnswers(): UatNote {
  const k = kit('plain', '4:5');
  return {
    title: 'Copied exam answers (hidden)',
    author: S1,
    module: DB,
    theme: 'plain',
    aspect: '4:5',
    hidden: true,
    tags: ['uat', 'moderation'],
    slides: tinted(solid('#f3f4f6'), [
      {
        parts: [
          k.shape('triangle', 400, 130, 200, 180, '#fbbf24'),
          k.text(p(b('!')), 400, 190, 200, 100, 76, { align: 'center', color: INK }),
          k.text(p('Past exam answers'), 70, 370, 860, 80, 52, { align: 'center' }),
          k.image('answer-sheet', 270, 850, 460, 'An exam paper stamped as copied'),
          k.text(
            ul(
              'Answers copied from a past paper',
              'Reported by two students',
              'Hidden by moderation, reports still open',
            ),
            70,
            490,
            860,
            330,
            38,
          ),
        ],
      },
    ]),
  };
}

/** Puts a title slide in one of the cover looks before the note's own slides (#211). */
const withCover = (note: UatNote, look: number, palette: number, text: Omit<CoverText, 'title'>): UatNote => ({
  ...note,
  slides: [cover(look, palette, note.aspect, { title: note.title, ...text }), ...note.slides],
});

/** Oldest first. Modules take turns, so a newest-first list is not one topic (#86, ADR 0115). */
export const NOTES: UatNote[] = [
  normalisation(),
  scheduling(),
  withCover(scrum(), 3, 5, { kicker: 'Agile · Scrum', steps: ['Roles', 'Events', 'Artefacts'] }),
  withCover(joins(), 2, 1, { kicker: 'Database systems · SQL', steps: ['Match', 'Keep', 'Filter'] }),
  withCover(paging(), 2, 2, { kicker: 'Operating systems', steps: ['Page', 'Table', 'Frame'] }),
  withCover(stories(), 4, 1, { kicker: 'Requirements', steps: ['Role', 'Goal', 'Benefit'] }),
  withCover(acid(), 4, 6, { kicker: 'Transactions', steps: ['All or nothing', 'Isolate', 'Persist'] }),
  withCover(tcpUdp(), 7, 4, { kicker: 'Computer networks', steps: ['SYN', 'SYN-ACK', 'ACK'] }),
  withCover(sprintPlanning(), 0, 5, { kicker: 'Agile', steps: ['Goal', 'Capacity', 'Plan'] }),
  withCover(indexes(), 6, 4, { kicker: 'Query speed', steps: ['scan', 'seek', 'explain'] }),
  withCover(subnetting(), 1, 3, { kicker: 'IP addressing', steps: ['prefix', 'mask', 'hosts'] }),
  withCover(testingLevels(), 5, 1, { kicker: 'Software quality' }),
  withCover(threads(), 0, 3, { kicker: 'Concurrency', steps: ['Share', 'Race', 'Lock'] }),
  withCover(risk(), 7, 7, { kicker: 'Project management', steps: ['Identify', 'Rate', 'Respond'] }),
  copiedAnswers(),
];
