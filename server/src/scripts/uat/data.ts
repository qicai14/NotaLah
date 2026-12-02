import type { Deck } from '@notalah/shared';
import { NOTES } from './notes';
import { type AssetIds, buildDeck, type SlideSpec } from './slides';

export type UatRole = 'admin' | 'lecturer' | 'student';
/** Public per-role defaults (admin123, lecturer123, student123), for a local demo only. */
export const defaultUatPassword = (role: UatRole): string => `${role}123`;
export const uatPassword = (role: UatRole): string => {
  if (process.env.NODE_ENV === 'production' && !process.env.UAT_PASSWORD) {
    throw new Error('UAT_PASSWORD is required in production: the default passwords are public');
  }
  const p = process.env.UAT_PASSWORD || defaultUatPassword(role);
  if (p.length < 8) throw new Error('UAT_PASSWORD must be at least 8 characters');
  if (Buffer.byteLength(p, 'utf8') > 72) throw new Error('UAT_PASSWORD must be at most 72 bytes');
  return p;
};

export const USER_PROGRAMME = 'BSc (Hons) Software Engineering';

export const USERS = [
  { email: 'admin@gmail.com', name: 'NotaLah Admin', role: 'admin', staffId: null },
  { email: 'aisha@gmail.com', name: 'Dr Aisha Rahman', role: 'lecturer', staffId: 'UATL01' },
  { email: 'daniel@gmail.com', name: 'Daniel Tan', role: 'student', staffId: null },
  { email: 'priya@gmail.com', name: 'Priya Nair', role: 'student', staffId: null },
  { email: 'weijie@gmail.com', name: 'Wei Jie Lim', role: 'student', staffId: null },
] as const;

export const MODULES = [
  { code: 'UAT101-3-2', name: 'Database Systems', programme: USER_PROGRAMME },
  { code: 'UAT102-3-2', name: 'Operating Systems and Networks', programme: USER_PROGRAMME },
  { code: 'UAT103-3-2', name: 'Agile Software Development', programme: USER_PROGRAMME },
] as const;

export interface UatNote {
  title: string;
  author: (typeof USERS)[number]['email'];
  module: (typeof MODULES)[number]['code'];
  theme: Deck['theme'];
  aspect: Deck['aspect'];
  tags: string[];
  slides: SlideSpec[];
  /** Hidden by moderation: the admin's suspend step targets its author. */
  hidden?: true;
}

export interface UatReport {
  reporter: (typeof USERS)[number]['email'];
  title: string;
  reason: 'inaccurate' | 'inappropriate' | 'spam' | 'plagiarism' | 'copyright' | 'other';
  details: string;
}

export { NOTES };

/** The note's deck; the default asset id only stands in when validating before the images are stored. */
export const toDeck = (n: UatNote, assetId: AssetIds = () => 1): Deck =>
  buildDeck(n.aspect, n.theme, n.slides, assetId);

/** Three open reports: two on the hidden note, one on a published note. Reporters are never the author. */
export const REPORTS: UatReport[] = [
  {
    reporter: 'priya@gmail.com',
    title: 'Copied exam answers (hidden)',
    reason: 'plagiarism',
    details: 'These are answers from the 2025 final exam paper.',
  },
  {
    reporter: 'weijie@gmail.com',
    title: 'Copied exam answers (hidden)',
    reason: 'copyright',
    details: 'Copied from the marking scheme of the lecturer.',
  },
  {
    reporter: 'daniel@gmail.com',
    title: 'Subnetting made simple',
    reason: 'inaccurate',
    details: 'The /26 host count looks wrong to me.',
  },
];
