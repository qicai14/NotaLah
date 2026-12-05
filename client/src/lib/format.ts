export function timeAgo(iso: string | null): string {
  if (!iso) return '';
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)}d ago`;
  // Same short form as message times ("28 Nov"), with the year only when it is not this year.
  const d = new Date(iso);
  const year = d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric';
  return d.toLocaleDateString([], { day: 'numeric', month: 'short', year });
}

export const visibilityLabel = (v: string | null) =>
  v === 'public' ? 'Public' : v === 'contacts' ? 'Friends only' : 'Draft';
