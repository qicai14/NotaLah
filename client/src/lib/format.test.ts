import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { timeAgo } from './format';

describe('timeAgo', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-06T12:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('CLI-TC125: short forms under a week, then a date with the year only when it is not this year', () => {
    expect(timeAgo('2026-12-06T11:30:00Z')).toBe('30m ago');
    expect(timeAgo('2026-12-06T07:00:00Z')).toBe('5h ago');
    expect(timeAgo('2026-12-03T12:00:00Z')).toBe('3d ago');
    expect(timeAgo('2026-11-20T12:00:00Z')).toBe(
      new Date('2026-11-20T12:00:00Z').toLocaleDateString([], { day: 'numeric', month: 'short' }),
    );
    const last = timeAgo('2025-11-20T12:00:00Z');
    expect(last).toContain('2025');
    expect(timeAgo(null)).toBe('');
  });
});
