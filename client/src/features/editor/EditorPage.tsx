import type { SlideElement } from '@notalah/shared';
import { ArrowLeft, Check, CloudOff, LoaderCircle, NotebookPen, Redo2, Undo2, X } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AiAssistedBadge } from '@/components/AiAssistedBadge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { DESKTOP, useMediaQuery } from '@/hooks/useMediaQuery';
import { api, ApiError, errorText } from '@/lib/api';
import { useFetch } from '@/lib/useFetch';
import { cn } from '@/lib/utils';
import type { ModuleRef, Note } from '@/types';
import { useAuth } from '../auth/AuthContext';
import { PublishDialog, type PublishChoice } from '../notes/PublishDialog';
import { selectedElements } from './arrange';
import { AspectPicker } from './AspectPicker';
import { Canvas } from './Canvas';
import { afterLockWon, useEditLock } from './lock';
import { LockedNotice, ViewOnly } from './LockedNotice';
import { useVideoPolling } from './MediaPanels';
import { ElementBar } from './ElementBar';
import { type Details, PanelBody, type PanelId, PANELS } from './Panels';
import {
  autosaveDelay,
  type Backup,
  clearBackup,
  keepMine,
  noteToDeck,
  noteTracks,
  noteToMeta,
  readBackup,
  saveNote,
  type SaveOutcome,
  snapshot,
  writeBackup,
} from './save';
import { PageNotes } from './PageNotes';
import { SlideStrip } from './SlideStrip';
import { emptyDeck, offsetCopy, useEditor } from './store';

/** Focus is in a field, rich text, a dialog or a menu, which keep their own keyboard handling. */
const ownsKeys = (t: EventTarget | null) =>
  t instanceof HTMLElement &&
  (t.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) ||
    t.closest('[role=dialog], [role=alertdialog], [role=menu]') !== null);

/** Edits that only survive on this device: a published note before Update, or a draft the lock keeps from saving. */
const needsBackup = (s: { dirty: boolean; meta: { status: string }; saveState: string }) =>
  s.dirty && (s.meta.status === 'published' || s.saveState === 'locked');

export function SaveStatus() {
  const saveState = useEditor((s) => s.saveState);
  const dirty = useEditor((s) => s.dirty);
  const meta = useEditor((s) => s.meta);
  let icon: ReactNode = null;
  let text = '';
  if (saveState === 'saving') {
    icon = <LoaderCircle className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />;
    text = 'Saving…';
  } else if (saveState === 'error' || saveState === 'conflict' || saveState === 'locked') {
    icon = <CloudOff className="size-3.5" aria-hidden="true" />;
    text = 'Not saved';
  } else if (dirty && meta.status === 'published') text = 'Unsaved changes';
  else if (dirty) text = 'Editing';
  else if (saveState === 'saved') {
    icon = <Check className="size-3.5" aria-hidden="true" />;
    text = 'Saved';
  }
  return (
    <>
      {meta.aiAssisted && <AiAssistedBadge className="shrink-0" />}
      <span role="status" className="flex items-center gap-1 text-caption whitespace-nowrap text-muted-foreground">
        {icon}
        {text}
      </span>
    </>
  );
}

function Banner({ tone, children }: { tone: 'error' | 'info'; children: ReactNode }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-2 text-body-sm',
        tone === 'error' ? 'bg-destructive/10 font-medium text-destructive' : 'bg-surface text-foreground',
      )}
    >
      {children}
    </div>
  );
}

function UndoRedo({ size, disabled }: { size: 'icon' | 'icon-sm'; disabled: boolean }) {
  // While a text box is open, Ctrl+Z belongs to TipTap; the header buttons would undo around it, so they wait.
  const typing = useEditor((s) => s.textEditor !== null);
  const canUndo = useEditor((s) => s.past.length > 0 || s.previewBase !== null) && !typing && !disabled;
  const canRedo = useEditor((s) => s.future.length > 0) && !typing && !disabled;
  return (
    <>
      <Button
        variant="ghost"
        size={size}
        aria-label="Undo"
        title="Undo (Ctrl+Z)"
        disabled={!canUndo}
        onClick={() => useEditor.getState().undo()}
      >
        <Undo2 />
      </Button>
      <Button
        variant="ghost"
        size={size}
        aria-label="Redo"
        title="Redo (Ctrl+Shift+Z)"
        disabled={!canRedo}
        onClick={() => useEditor.getState().redo()}
      >
        <Redo2 />
      </Button>
    </>
  );
}

/** The slide editor (R21c, wireframes 19-29): Canva-style board, panels, slide strip, autosave for drafts. */
export default function EditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const desktop = useMediaQuery(DESKTOP);
  const modules = useFetch<{ modules: ModuleRef[] }>('/modules');
  useVideoPolling();

  const meta = useEditor((s) => s.meta);
  const saveState = useEditor((s) => s.saveState);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notMine, setNotMine] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [panel, setPanel] = useState<PanelId | null>('text');
  const [sheet, setSheet] = useState<PanelId | null>(null);
  const [backup, setBackup] = useState<Backup | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  /** The owner, or a co-author with edit access (R30), who edits content only. */
  const [role, setRole] = useState<'owner' | 'edit'>('owner');
  const userId = useRef(user?.id);
  userId.current = user?.id;
  // The soft lock (D46): while someone else holds it, this editor is read-only. Winning it after a wait reloads the
  // note, so editing starts from what the other editor saved.
  const lock = useEditLock(ready && !loadError && !notMine ? meta.noteId : null, () =>
    afterLockWon(() => {
      const noteId = useEditor.getState().meta.noteId;
      if (noteId) fetchAndLoad(noteId).catch((e) => setLoadError(errorText(e)));
    }),
  );
  const readOnly = lock.state.kind === 'locked';
  const readOnlyRef = useRef(readOnly);
  readOnlyRef.current = readOnly;
  useEffect(() => useEditor.setState({ readOnly }), [readOnly]);

  async function fetchAndLoad(noteId: number) {
    const { note } = await api<{ note: Note }>(`/notes/${noteId}`);
    const mine = note.myRole ?? (note.author.id === user?.id ? 'owner' : null);
    if (mine !== 'owner' && mine !== 'edit') return setNotMine(true);
    setRole(mine);
    useEditor.getState().load(noteToDeck(note), noteToMeta(note), note.assets, note.videoStatus, noteTracks(note));
    setBackup(readBackup(note.id, note.updatedAt, user?.id));
  }

  // Load once per mount. Right after the first autosave creates the note the URL changes and this page remounts; the
  // store already holds that note (and whatever was typed meanwhile), so it is kept rather than refetched.
  useEffect(() => {
    const created = (location.state as { created?: boolean } | null)?.created;
    if (id && created && useEditor.getState().meta.noteId === Number(id)) {
      void navigate(location.pathname, { replace: true, state: null }); // a reload must refetch
      setReady(true);
      return;
    }
    if (!id) {
      useEditor.getState().load(emptyDeck());
      setReady(true);
      return;
    }
    fetchAndLoad(Number(id))
      .catch((e) => setLoadError(errorText(e)))
      .finally(() => setReady(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per mount; the route key remounts per note
  }, []);

  /** After any save: show errors, or move a new note to its own URL. */
  const afterSave = useRef<(r: SaveOutcome) => void>(() => {});
  afterSave.current = (r) => {
    if (!r.ok) return setErrors(r.errors);
    setErrors({});
    if (!id) void navigate(`/notes/${r.note.id}/edit`, { replace: true, state: { created: true } });
  };

  // Autosave for drafts: 2 s after the last change, at most 10 s after the first unsaved one, and when the tab hides.
  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let first: number | null = null;
    const eligible = () => {
      const s = useEditor.getState();
      return s.dirty && s.meta.status === 'draft' && s.saveState !== 'conflict' && s.saveState !== 'locked';
    };
    const run = async () => {
      first = null;
      if (!eligible()) return;
      const r = await saveNote('draft');
      if (!alive) return;
      afterSave.current(r);
      if (r.ok) schedule();
    };
    const schedule = () => {
      if (!alive || !eligible()) return;
      first ??= Date.now();
      clearTimeout(timer);
      timer = setTimeout(run, autosaveDelay(first, Date.now()));
    };
    const onHide = () => {
      if (document.visibilityState !== 'hidden') return;
      clearTimeout(timer);
      void run();
    };
    const unsub = useEditor.subscribe((s, p) => s.rev !== p.rev && schedule());
    document.addEventListener('visibilitychange', onHide);
    return () => {
      alive = false;
      unsub();
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onHide);
      if (eligible()) void saveNote('draft', snapshot()); // leaving within the idle delay still saves this draft
    };
  }, []);

  // Published notes only change on Update, and a locked draft cannot be saved, so those edits are backed up on this
  // device (D52): 800 ms after a change, and at once when the tab hides or the editor closes.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const flush = () => {
      if (timer === undefined) return;
      clearTimeout(timer);
      timer = undefined;
      writeBackup(userId.current);
    };
    const unsub = useEditor.subscribe((s, p) => {
      if ((s.rev === p.rev && s.saveState === p.saveState) || !needsBackup(s)) return;
      clearTimeout(timer);
      timer = setTimeout(flush, 800);
    });
    const onHide = () => document.visibilityState === 'hidden' && flush();
    document.addEventListener('visibilitychange', onHide);
    return () => {
      unsub();
      document.removeEventListener('visibilitychange', onHide);
      flush();
    };
  }, []);

  // Undo, redo, copy, paste and duplicate from the keyboard, except while typing (TipTap and inputs keep their own).
  useEffect(() => {
    let copied: SlideElement[] = [];
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || ownsKeys(e.target) || readOnlyRef.current) return;
      const st = useEditor.getState();
      const elements = st.deck.slides[st.activeSlide].elements;
      const selected = selectedElements();
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) st.undo();
      else if ((k === 'z' && e.shiftKey) || k === 'y') st.redo();
      else if (k === 'a') st.select(elements.map((el) => el.id));
      else if (k === 'c' && selected.length) copied = selected;
      else if (k === 'v' && copied.length) st.addElements(copied.map(offsetCopy));
      else if (k === 'd' && selected.length) st.addElements(selected.map(offsetCopy));
      else return;
      e.preventDefault();
    };
    const onLeave = (e: BeforeUnloadEvent) => {
      if (!useEditor.getState().dirty) return;
      e.preventDefault();
      e.returnValue = ''; // older browsers only show the prompt when this is set
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('beforeunload', onLeave);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('beforeunload', onLeave);
    };
  }, []);

  /** Back links: leave freely when the edits will be saved or backed up, otherwise ask first (D56). */
  function confirmLeave(e: { preventDefault(): void }) {
    const st = useEditor.getState();
    if (!st.dirty) return;
    const blocked = st.saveState === 'conflict' || st.saveState === 'locked' || st.saveState === 'error';
    const kept = st.meta.status === 'draft' ? !blocked : !blocked && writeBackup(userId.current);
    if (!kept && !window.confirm('Leave without saving?')) e.preventDefault();
  }

  async function run(save: () => Promise<SaveOutcome>, publishing: boolean) {
    setBusy(true);
    const r = await save();
    setBusy(false);
    setDialog(false);
    if (r.ok && publishing) {
      clearBackup(r.note.id);
      void navigate(`/notes/${r.note.id}`);
      return;
    }
    afterSave.current(r);
    if (!r.ok && (r.errors.moduleId || r.errors.hashtags)) {
      if (desktop) setPanel('details');
      else setSheet('details');
    }
  }

  /** The owner publishes the last saved version while a co-author holds the lock (wireframe 29). */
  async function publishSaved(choice: PublishChoice) {
    if (!meta.noteId || choice === 'draft') return;
    setBusy(true);
    try {
      await api(`/notes/${meta.noteId}/publish`, { method: 'POST', body: { visibility: choice } });
      void navigate(`/notes/${meta.noteId}`);
    } catch (e) {
      setDialog(false);
      const fields: Record<string, string> = e instanceof ApiError ? e.errors : {};
      // Details cannot be edited while someone else holds the lock, so say how the missing ones get filled in.
      const later: Record<string, string> =
        fields.moduleId || fields.hashtags ? { lock: 'Add them once the note is free to edit, then publish.' } : {};
      setErrors(Object.keys(fields).length ? { ...fields, ...later } : { form: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  const published = meta.status === 'published';
  const owner = role === 'owner';
  const resaveChoice: PublishChoice = published ? (meta.visibility ?? 'public') : 'draft';

  if (!ready) {
    return (
      <p role="status" className="grid h-dvh place-items-center bg-editor-canvas text-body-sm text-muted-foreground">
        Loading…
      </p>
    );
  }
  if (loadError || notMine) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-16 text-center">
        <p role="alert" className="text-body-sm font-medium text-destructive">
          {notMine ? 'You can only edit your own notes and notes shared with you for editing.' : loadError}
        </p>
        <Button asChild variant="secondary">
          <Link to="/drafts">Back to drafts</Link>
        </Button>
      </div>
    );
  }

  const details: Details = {
    moduleId: meta.moduleId,
    hashtags: meta.hashtags,
    errors,
    modules: modules.data?.modules,
    modulesError: modules.error,
    setModuleId: (moduleId) => useEditor.getState().setMeta({ moduleId }),
    moduleLocked: !owner,
    setHashtags: (hashtags) => useEditor.getState().setMeta({ hashtags }),
  };
  const formErrors = Object.entries(errors).filter(([k]) => k !== 'title');

  const titleInput = (
    <div className="min-w-0 flex-1">
      <label htmlFor="note-title" className="sr-only">
        Title
      </label>
      <input
        id="note-title"
        value={meta.title}
        readOnly={readOnly}
        maxLength={150}
        placeholder="Untitled note"
        onChange={(e) => useEditor.getState().setMeta({ title: e.target.value })}
        aria-invalid={errors.title ? true : undefined}
        aria-describedby={errors.title ? 'title-error' : undefined}
        className="h-9 w-full max-w-md truncate rounded-md border border-transparent bg-transparent px-2 text-body font-semibold outline-none placeholder:text-muted-foreground hover:border-input focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25 aria-invalid:border-destructive"
      />
    </div>
  );

  const banners = (
    <>
      {saveState === 'conflict' && (
        <Banner tone="error">
          <span>This note was changed elsewhere since you opened it.</span>
          <Button
            size="xs"
            variant="secondary"
            onClick={() => meta.noteId && fetchAndLoad(meta.noteId).catch((e) => setErrors({ form: errorText(e) }))}
          >
            Reload
          </Button>
          <Button size="xs" onClick={() => run(() => keepMine(!owner), published)}>
            Keep mine
          </Button>
        </Banner>
      )}
      {saveState === 'locked' && (
        <Banner tone="error">
          <span>Another collaborator is editing this note. Your changes are kept on this device until it is free.</span>
          <Button size="xs" onClick={() => run(() => saveNote(resaveChoice), false)}>
            Try again
          </Button>
        </Banner>
      )}
      {backup && (
        <Banner tone="info">
          <span>
            You have unsaved changes on this device from{' '}
            {new Date(backup.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.
          </span>
          <Button
            size="xs"
            onClick={() => {
              const { load, meta: m, setMeta, assets, videoStatus } = useEditor.getState();
              load(backup.deck, m, assets, videoStatus);
              setMeta(backup.meta);
              setBackup(null);
            }}
          >
            Restore
          </Button>
          <Button
            size="xs"
            variant="ghost"
            onClick={() => {
              if (meta.noteId) clearBackup(meta.noteId);
              setBackup(null);
            }}
          >
            Discard
          </Button>
        </Banner>
      )}
      {(errors.title || formErrors.length > 0) && (
        <Banner tone="error">
          {errors.title && <span id="title-error">{errors.title}</span>}
          {formErrors.map(([k, v]) => (
            <span key={k}>{v}</span>
          ))}
        </Banner>
      )}
    </>
  );

  // Co-authors save content but never publish (D44); while locked, only the owner's publish of a saved draft is left.
  const canPublish = published ? !readOnly : owner;
  const actions = (
    <>
      {!published && desktop && (
        <Button
          variant="secondary"
          size="sm"
          disabled={busy || readOnly}
          onClick={() => run(() => saveNote('draft'), false)}
        >
          Save draft
        </Button>
      )}
      {canPublish ? (
        <Button size="sm" disabled={busy} onClick={() => setDialog(true)}>
          {published ? 'Update' : 'Publish'}
        </Button>
      ) : (
        <Button size="sm" disabled title="Only the owner can publish">
          {published ? 'Update' : 'Publish'}
        </Button>
      )}
    </>
  );
  const holder = lock.state.kind === 'locked' ? lock.state.holder : null;

  // While locked the owner publishes the last saved version as it is (wireframe 29); otherwise this editor's state.
  const dialogEl = dialog && (
    <PublishDialog
      initial={readOnly ? 'public' : meta.visibility}
      alreadyPublished={readOnly || published}
      busy={busy}
      title={readOnly ? 'Publish the last saved version' : undefined}
      note={readOnly ? `${holder?.displayName ?? 'The editor'}'s unsaved changes are not included.` : undefined}
      onClose={() => setDialog(false)}
      onChoose={readOnly ? publishSaved : (c) => run(() => saveNote(c), c !== 'draft')}
      preview={{
        title: meta.title,
        slide: useEditor.getState().deck.slides[0],
        aspect: useEditor.getState().deck.aspect,
        slides: useEditor.getState().deck.slides.length,
        assets: useEditor.getState().assets,
      }}
    />
  );
  const lockNotice = holder && <LockedNotice holder={holder} owner={owner && !published} onRetry={lock.retry} />;
  const coAuthorHint = !owner && !published && !readOnly && (
    <span className="hidden text-caption whitespace-nowrap text-muted-foreground lg:inline">
      Only the owner can publish
    </span>
  );

  if (!desktop) {
    return (
      <main id="main" tabIndex={-1} className="flex h-dvh flex-col bg-editor-canvas text-foreground">
        <h1 className="sr-only">{id ? 'Edit note' : 'Create note'}</h1>
        <header className="flex h-topbar shrink-0 items-center gap-1 border-b bg-background px-2">
          <Button asChild variant="ghost" size="icon-sm" aria-label="Back to drafts">
            <Link to="/drafts" onClick={confirmLeave}>
              <ArrowLeft />
            </Link>
          </Button>
          <div className="flex min-w-0 flex-1 flex-col">
            {titleInput}
            <span className="flex items-center gap-1 px-2">{readOnly ? <ViewOnly /> : <SaveStatus />}</span>
          </div>
          <UndoRedo size="icon-sm" disabled={readOnly} />
          {actions}
        </header>
        {banners}
        {lockNotice}
        <div className="h-12 shrink-0 overflow-x-auto border-b bg-background [scrollbar-width:none]">
          <div className="flex h-full items-center">
            {readOnly ? <p className="px-3 text-body-sm text-muted-foreground">Read only</p> : <ElementBar />}
          </div>
        </div>
        <div className="min-h-0 flex-1">
          <Canvas compact readOnly={readOnly} />
        </div>
        {notesOpen && <PageNotes readOnly={readOnly} />}
        <div className="flex shrink-0 items-center gap-1 border-t bg-background px-2">
          <div className="min-w-0 flex-1">
            <SlideStrip compact readOnly={readOnly} />
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Page notes"
            aria-pressed={notesOpen}
            onClick={() => setNotesOpen(!notesOpen)}
            className="shrink-0 rounded-md aria-pressed:bg-surface-strong"
          >
            <NotebookPen />
          </Button>
          <AspectPicker compact disabled={readOnly} />
        </div>
        <nav
          aria-label="Editor tools"
          className="flex shrink-0 overflow-x-auto border-t bg-background pb-[env(safe-area-inset-bottom)] [scrollbar-width:none]"
        >
          {PANELS.map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={readOnly}
              onClick={() => setSheet(p.id)}
              className="flex h-14 min-w-16 flex-1 flex-col items-center justify-center gap-0.5 text-caption text-muted-foreground active:scale-[0.97] disabled:opacity-40"
            >
              <p.icon className="size-5" aria-hidden="true" />
              {p.label}
            </button>
          ))}
        </nav>
        <Sheet open={sheet !== null} onOpenChange={(o) => !o && setSheet(null)}>
          <SheetContent side="bottom" className="max-h-[70dvh] overflow-y-auto rounded-t-2xl border-t-0 p-5">
            <SheetHeader className="p-0">
              <SheetTitle>{PANELS.find((p) => p.id === sheet)?.label}</SheetTitle>
              <SheetDescription className="sr-only">Add to the current slide</SheetDescription>
            </SheetHeader>
            {sheet && <PanelBody id={sheet} details={details} onAdd={() => setSheet(null)} />}
          </SheetContent>
        </Sheet>
        {dialogEl}
      </main>
    );
  }

  const active = readOnly ? undefined : PANELS.find((p) => p.id === panel);
  return (
    <main id="main" tabIndex={-1} className="flex h-dvh flex-col bg-editor-canvas text-foreground">
      <h1 className="sr-only">{id ? 'Edit note' : 'Create note'}</h1>
      <header className="flex h-topbar shrink-0 items-center gap-2 border-b bg-background px-3">
        <Button asChild variant="ghost" size="sm">
          <Link to="/drafts" onClick={confirmLeave}>
            <ArrowLeft aria-hidden="true" />
            Drafts
          </Link>
        </Button>
        <span className="h-6 w-px bg-border" aria-hidden="true" />
        {titleInput}
        {readOnly ? <ViewOnly /> : <SaveStatus />}
        <UndoRedo size="icon" disabled={readOnly} />
        <span className="h-6 w-px bg-border" aria-hidden="true" />
        <AspectPicker compact={false} disabled={readOnly} />
        {coAuthorHint}
        {actions}
      </header>
      <div className="flex min-h-0 flex-1">
        <nav aria-label="Editor panels" className="flex w-rail-collapsed shrink-0 flex-col gap-1 border-r bg-rail py-2">
          {PANELS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={!readOnly && panel === p.id}
              disabled={readOnly}
              onClick={() => setPanel(panel === p.id ? null : p.id)}
              className="mx-1.5 flex h-16 flex-col items-center justify-center gap-1 rounded-md text-caption text-muted-foreground transition-colors duration-(--duration-fast) hover:bg-surface hover:text-foreground disabled:pointer-events-none disabled:opacity-40 aria-pressed:bg-surface-strong aria-pressed:font-semibold aria-pressed:text-foreground"
            >
              <p.icon className="size-5" aria-hidden="true" />
              {p.label}
            </button>
          ))}
        </nav>
        {active && (
          <section aria-label={active.label} className="flex w-80 shrink-0 flex-col border-r bg-background">
            <div className="flex h-12 items-center justify-between px-4">
              <h2 className="text-title-sm font-semibold">{active.label}</h2>
              <Button variant="ghost" size="icon-sm" aria-label="Close panel" onClick={() => setPanel(null)}>
                <X />
              </Button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">
              <PanelBody id={active.id} details={details} />
            </div>
          </section>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-12 shrink-0 items-center overflow-x-auto border-b bg-background [scrollbar-width:thin]">
            {readOnly ? <p className="px-3 text-body-sm text-muted-foreground">Read only</p> : <ElementBar />}
          </div>
          {banners}
          {lockNotice}
          <div className="min-h-0 flex-1">
            <Canvas compact={false} readOnly={readOnly} />
          </div>
          {notesOpen && <PageNotes readOnly={readOnly} />}
          <div className="flex shrink-0 items-center gap-3 border-t bg-background px-3">
            <div className="min-w-0 flex-1">
              <SlideStrip compact={false} readOnly={readOnly} />
            </div>
            <Button
              variant="ghost"
              size="sm"
              aria-pressed={notesOpen}
              onClick={() => setNotesOpen(!notesOpen)}
              className="shrink-0 rounded-md aria-pressed:bg-surface-strong"
            >
              <NotebookPen aria-hidden="true" />
              Notes
            </Button>
            <SlideCount />
          </div>
        </div>
      </div>
      {dialogEl}
    </main>
  );
}

function SlideCount() {
  const label = useEditor((s) => `Slide ${s.activeSlide + 1} of ${s.deck.slides.length}`);
  return <span className="shrink-0 text-caption whitespace-nowrap text-muted-foreground tabular-nums">{label}</span>;
}
