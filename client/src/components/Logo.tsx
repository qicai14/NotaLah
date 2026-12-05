import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

/**
 * The NotaLah mark (ADR 0119): an open book with a pencil on a forest tile. The tile carries its own ground, so one
 * version works on light, dark and the cream Welcome page. Same drawing as public/favicon.svg; keep the two in step.
 */
function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-9 shrink-0', className)}>
      <rect width="32" height="32" rx="8" className="fill-brand-forest" />
      <path
        d="M15.2 11.6C12.4 9.9 9 9.5 5.5 10.2v13.6c3.5-.6 6.9-.2 9.7 1.5zM16.8 11.6c2.8-1.7 6.2-2.1 9.7-1.4v13.6c-3.5-.6-6.9-.2-9.7 1.5z"
        className="fill-brand-paper"
      />
      <g transform="rotate(-45 19 19)">
        <path d="M19 19l3.2-2.2v4.4z" className="fill-brand-plum" />
        <rect x="22" y="16.8" width="9" height="4.4" className="fill-brand-sky" />
        <rect x="30.4" y="16.8" width="2.4" height="4.4" rx=".6" className="fill-brand-paper" />
      </g>
    </svg>
  );
}

/** The mark plus the "NotaLah" wordmark in Fraunces, unless `compact`. */
export function Logo({ compact = false, to = '/', className }: { compact?: boolean; to?: string; className?: string }) {
  return (
    <Link
      to={to}
      aria-label={compact ? 'NotaLah home' : undefined}
      className={cn('inline-flex items-center gap-2.5 rounded-md text-foreground', className)}
    >
      <LogoMark />
      {!compact && (
        <span className="font-display text-[1.5rem] leading-none font-semibold tracking-[-0.02em]">NotaLah</span>
      )}
    </Link>
  );
}
