import { type KeyboardEvent, useEffect, useState } from 'react';

import { LIMITS } from '@notalah/shared';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useFetch } from '@/lib/useFetch';
import { cn } from '@/lib/utils';
import { addHashtags } from '../../lib/hashtags';

/**
 * Chip input: Enter or comma adds a tag, '#' is stripped, tags are lowercased and unique. Existing hashtags that start
 * with the typed text are offered in a listbox (arrows, Enter, Escape).
 */
export function HashtagInput({
  value,
  onChange,
  error,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  error?: string;
}) {
  const [text, setText] = useState('');
  const [local, setLocal] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const typed = text.trim().replace(/^#+/, '').toLowerCase();
  const prefix = useDebouncedValue(typed, 200);
  const { data } = useFetch<{ hashtags: { name: string; noteCount: number }[] }>(
    /^[a-z0-9_]{1,50}$/.test(prefix) ? `/search/hashtags?q=${prefix}` : null,
  );
  const options =
    open && prefix === typed && value.length < LIMITS.hashtags
      ? (data?.hashtags ?? []).filter((h) => !value.includes(h.name))
      : [];
  const expanded = options.length > 0;

  // The phone sheet closes on Escape from a document capture listener, so the open list takes the key one step earlier.
  useEffect(() => {
    if (!expanded) return;
    const onEscape = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      setActive(-1);
    };
    window.addEventListener('keydown', onEscape, true);
    return () => window.removeEventListener('keydown', onEscape, true);
  }, [expanded]);

  function commit(raw: string) {
    const { tags, error: err } = addHashtags(value, raw);
    setLocal(err);
    if (tags !== value) onChange(tags);
    if (!err) setText('');
    setActive(-1);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && typed) {
      e.preventDefault();
      if (!expanded) return setOpen(true);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => (i < 0 && step < 0 ? options.length - 1 : (i + step + options.length) % options.length));
    } else if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commit((e.key === 'Enter' && options[active]?.name) || text);
    } else if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1));
  }

  const shown = local ?? error;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="hashtag-input" className="text-sm font-medium">
        Hashtags ({value.length}/{LIMITS.hashtags})
      </label>
      <div>
        <div
          className={`flex flex-wrap items-center gap-2 rounded-md border bg-card px-2 py-1.5 ${shown ? 'border-destructive' : 'border-input'}`}
        >
          {value.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-sm text-primary"
            >
              #{t}
              <button
                type="button"
                aria-label={`Remove hashtag ${t}`}
                onClick={() => onChange(value.filter((x) => x !== t))}
              >
                ×
              </button>
            </span>
          ))}
          <input
            id="hashtag-input"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setOpen(true);
              setActive(-1);
            }}
            onKeyDown={onKeyDown}
            onBlur={() => {
              setOpen(false);
              if (text) commit(text);
            }}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={expanded}
            aria-controls="hashtag-options"
            aria-activedescendant={options[active] ? `hashtag-option-${options[active].name}` : undefined}
            autoComplete="off"
            aria-invalid={shown ? true : undefined}
            aria-describedby="hashtag-hint"
            className="min-w-24 flex-1 outline-none"
          />
        </div>
        {/* In the flow, not floating: the phone sheet is only as tall as its content and would clip an overlay. */}
        <ul
          id="hashtag-options"
          role="listbox"
          aria-label="Existing hashtags"
          hidden={!expanded}
          className="mt-1 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-(--shadow-float)"
        >
          {options.map((h, i) => (
            <li
              key={h.name}
              id={`hashtag-option-${h.name}`}
              role="option"
              aria-selected={i === active}
              // Keeps focus in the input, so blur does not add the half-typed text first.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => commit(h.name)}
              className={cn(
                'flex cursor-pointer justify-between gap-3 rounded-sm px-2 py-1.5 text-sm hover:bg-surface',
                i === active && 'bg-surface-strong ring-2 ring-ring ring-inset',
              )}
            >
              <span className="truncate">#{h.name}</span>
              <span className="shrink-0 text-muted-foreground">
                {h.noteCount} {h.noteCount === 1 ? 'note' : 'notes'}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <p id="hashtag-hint" className="text-xs text-muted-foreground">
        Press Enter or comma to add. At least one is needed to publish.
      </p>
      {shown && (
        <p role="alert" className="text-sm text-destructive">
          {shown}
        </p>
      )}
    </div>
  );
}
