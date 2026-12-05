import { Bookmark, Check, Heart, MessageCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { markGuest } from './guest';
import Login from './Login';
import Register from './Register';

/** A still of the phone feed, drawn with tokens so it follows the theme. Decorative. */
function PhonePreview() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-[17.5rem] select-none lg:w-[19rem]">
      <div className="rounded-[2.75rem] border-[10px] border-foreground bg-background p-2 text-foreground shadow-(--shadow-float)">
        <div className="flex items-center justify-center gap-5 pt-3 pb-2 text-caption font-bold">
          <span className="border-b-2 border-foreground pb-1">Feed</span>
          <span className="pb-1 text-muted-foreground">Following</span>
        </div>
        <div className="flex gap-2 px-1">
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border bg-card">
            <div className="px-2.5 pt-2.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-surface px-1.5 py-0.5 text-[0.625rem] font-semibold">
                <Check className="size-2.5" /> Verified by Dr Lee
              </span>
            </div>
            <div className="px-3 pt-4 pb-3">
              <p className="text-[0.625rem] font-semibold text-muted-foreground">CT030-3-2</p>
              <p className="mt-1 text-[1.05rem] leading-tight font-extrabold tracking-[-0.02em]">
                Normalisation, 1NF to 3NF
              </p>
              <div className="mt-3 flex flex-col gap-1.5">
                <span className="h-1.5 w-full rounded-full bg-surface-strong" />
                <span className="h-1.5 w-4/5 rounded-full bg-surface-strong" />
                <span className="h-1.5 w-11/12 rounded-full bg-surface-strong" />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-1 rounded-md bg-surface p-1.5 text-[0.5625rem] font-semibold">
                <span className="rounded-sm bg-background px-1 py-1.5 text-center">StudentID</span>
                <span className="rounded-sm bg-background px-1 py-1.5 text-center">Module</span>
                <span className="rounded-sm bg-primary px-1 py-1.5 text-center text-primary-foreground">Grade</span>
              </div>
              <div className="mt-3 flex justify-center gap-1">
                <span className="h-1 w-3 rounded-full bg-foreground" />
                <span className="size-1 rounded-full bg-surface-strong" />
                <span className="size-1 rounded-full bg-surface-strong" />
                <span className="size-1 rounded-full bg-surface-strong" />
              </div>
            </div>
            <div className="mt-auto border-t bg-surface px-3 py-2.5">
              <p className="text-[0.6875rem] font-bold">Aina Rahman</p>
              <p className="text-[0.625rem] text-muted-foreground">#normalisation #sql</p>
            </div>
          </div>
          <div className="flex flex-col justify-end gap-2.5 pb-2">
            {[Heart, MessageCircle, Bookmark].map((Icon, i) => (
              <span key={i} className="grid size-8 place-items-center rounded-full bg-surface">
                <Icon className={i === 0 ? 'size-4 fill-like text-like' : 'size-4'} />
              </span>
            ))}
          </div>
        </div>
        <div className="mt-3 mb-1 flex justify-around px-2 pt-2 text-[0.5625rem] font-semibold text-muted-foreground">
          <span className="text-foreground">Home</span>
          <span>Saved</span>
          <span className="grid h-5 w-8 place-items-center rounded-sm bg-primary text-primary-foreground">+</span>
          <span>Drafts</span>
          <span>Profile</span>
        </div>
      </div>
    </div>
  );
}

const POINTS = [
  'One note per screen, ranked by likes, comments, recency and lecturer validation.',
  'A lecturer’s Super Like highlights the notes they would teach from.',
  'Notes are slides, so a whole topic fits in a minute of scrolling.',
];

/** A fanned stack of slide notes in the brand colours. Decorative. */
function SlideStack() {
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-[4/3] w-full max-w-[30rem] select-none">
      <div className="absolute inset-x-[6%] top-[4%] aspect-video rotate-[-7deg] rounded-xl bg-brand-sky" />
      <div className="absolute inset-x-[3%] top-[12%] aspect-video rotate-[4deg] rounded-xl bg-brand-forest" />
      <div className="absolute inset-x-0 top-[22%] flex aspect-video flex-col rounded-xl bg-brand-paper p-[6%] text-brand-ink shadow-(--shadow-float) ring-1 ring-brand-ink/10">
        <p className="text-[clamp(0.625rem,1.6vw,0.8125rem)] font-semibold text-brand-graphite">CT030-3-2</p>
        <p className="mt-1 font-display text-[clamp(1.125rem,3.4vw,1.75rem)] leading-tight font-semibold">
          Normalisation, 1NF to 3NF
        </p>
        <div className="mt-[5%] flex flex-col gap-2">
          <span className="h-2 w-full rounded-full bg-brand-fog" />
          <span className="h-2 w-4/5 rounded-full bg-brand-fog" />
        </div>
        <div className="mt-auto grid grid-cols-3 gap-1.5 text-[clamp(0.5625rem,1.4vw,0.75rem)] font-semibold">
          {['StudentID', 'Module', 'Grade'].map((h, i) => (
            <span
              key={h}
              className={
                i === 2
                  ? 'rounded-md bg-brand-forest px-2 py-2.5 text-brand-paper'
                  : 'rounded-md bg-brand-fog px-2 py-2.5'
              }
            >
              {h}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const pill = 'h-12 rounded-full px-7 text-body';
const solid = cn(pill, 'bg-foreground text-background hover:bg-foreground/85');
const ghost = cn(pill, 'border border-foreground bg-transparent text-foreground hover:bg-foreground/5');

/** First screen for signed-out visitors (R31, wireframe 01), in the brand style (ADR 0119); ground, text and pills follow the theme (ADR 0122). `/login` and `/register` open their dialog on top. */
export default function Welcome({ dialog }: { dialog?: 'login' | 'register' }) {
  const navigate = useNavigate();
  const close = () => ((window.history.state?.idx ?? 0) > 0 ? navigate(-1) : navigate('/welcome'));
  const browse = () => {
    markGuest();
    void navigate('/');
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-5 md:px-10">
        <Logo to="/welcome" />
        <nav aria-label="Account" className="flex items-center gap-2">
          <Button asChild className={cn(solid, 'h-10 px-5 text-body-sm')}>
            <Link to="/login">Log in</Link>
          </Button>
          <Button asChild className={cn(ghost, 'h-10 px-5 text-body-sm max-sm:hidden')}>
            <Link to="/register">Register</Link>
          </Button>
        </nav>
      </header>

      <main id="main" className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pt-8 pb-16 md:px-10 lg:grid-cols-[1.1fr_1fr] lg:pt-14 lg:pb-24">
          <div>
            <h1 className="font-display text-[clamp(3.25rem,8vw,6rem)] leading-[0.95] font-medium tracking-[-0.03em] text-balance">
              Welcome to NotaLah
            </h1>
            <p className="mt-7 max-w-[32rem] text-[1.125rem] text-muted-foreground leading-8 md:text-[1.25rem]">
              Lecture notes from students in your modules, one card at a time. Scroll, like what helps, and see which
              notes your lecturers trust.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button className={solid} onClick={browse}>
                Browse as guest
              </Button>
              <Button asChild className={ghost}>
                <Link to="/login">Log in</Link>
              </Button>
              <Button asChild className={ghost}>
                <Link to="/register">Register</Link>
              </Button>
            </div>
            <p className="mt-5 max-w-[32rem] text-body-sm text-muted-foreground">
              Guests can read public notes and comments. Log in with your APU email to like, save and comment.
            </p>
          </div>
          <SlideStack />
        </section>

        <section aria-labelledby="how" className="bg-brand-forest text-brand-paper">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-16 md:px-10 lg:grid-cols-[1fr_auto] lg:gap-20 lg:py-24">
            <div>
              <h2
                id="how"
                className="font-display text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.02] font-medium tracking-[-0.02em] text-balance"
              >
                A whole topic in a minute of scrolling
              </h2>
              <ul className="mt-10 flex flex-col">
                {POINTS.map((p) => (
                  <li key={p} className="border-t border-brand-paper/25 py-5 text-[1.0625rem] leading-7 last:border-b">
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <PhonePreview />
          </div>
        </section>

        <section aria-labelledby="start" className="px-5 py-16 md:px-10 lg:py-24">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 rounded-[3rem] bg-brand-sky px-8 py-12 text-brand-ink md:flex-row md:items-center md:justify-between md:px-14">
            <h2
              id="start"
              className="max-w-[34rem] font-display text-[clamp(2rem,4vw,3rem)] leading-[1.05] font-medium tracking-[-0.02em] text-balance"
            >
              Your modules already have notes. Start reading.
            </h2>
            <Button asChild className={cn(pill, 'shrink-0 bg-brand-plum text-brand-paper hover:bg-brand-plum/85')}>
              <Link to="/register">Register</Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="bg-brand-char px-5 py-8 text-caption text-brand-fog md:px-10">
        <div className="mx-auto max-w-6xl">&copy; 2026 NotaLah</div>
      </footer>

      <Dialog open={dialog !== undefined} onOpenChange={(o) => !o && close()}>
        <DialogContent className="max-h-[92dvh] gap-0 overflow-y-auto p-6 sm:max-w-[28rem] sm:p-8">
          <DialogTitle className="mb-5 text-title font-bold">
            {dialog === 'register' ? 'Create your NotaLah account' : 'Log in to NotaLah'}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {dialog === 'register' ? 'Register with your APU email.' : 'Log in with your APU email and password.'}
          </DialogDescription>
          {dialog === 'register' ? <Register /> : dialog === 'login' ? <Login /> : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
