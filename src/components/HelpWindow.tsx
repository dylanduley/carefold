import { CircleHelp, GripHorizontal, X } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useLocation } from 'react-router';
import { helpFor } from '../data/help';
import { cn } from '../lib/cn';
import { useMediaQuery } from '../lib/useMediaQuery';

interface Pos {
  x: number;
  y: number;
}

const MARGIN = 12;
const GAP = 20;

export function HelpWindow({ onClose }: { onClose: () => void }) {
  const { pathname, search } = useLocation();
  const topic = helpFor(pathname, search);
  const isSmall = useMediaQuery('(max-width: 639px)');

  const panelRef = useRef<HTMLDivElement>(null);
  const dragOffset = useRef<Pos | null>(null);
  const [pos, setPos] = useState<Pos | null>(null);
  const [dragging, setDragging] = useState(false);

  const clamp = useCallback((p: Pos): Pos => {
    const el = panelRef.current;
    const w = el?.offsetWidth ?? 360;
    const h = el?.offsetHeight ?? 300;
    return {
      x: Math.min(Math.max(MARGIN, p.x), Math.max(MARGIN, window.innerWidth - w - MARGIN)),
      y: Math.min(Math.max(MARGIN, p.y), Math.max(MARGIN, window.innerHeight - h - MARGIN)),
    };
  }, []);

  useLayoutEffect(() => {
    if (isSmall) return;
    const el = panelRef.current;
    if (!el) return;
    const anchor = document.getElementById('sidebar-help-button')?.getBoundingClientRect();
    const start =
      anchor && anchor.right > 0
        ? { x: anchor.right + GAP, y: anchor.bottom - el.offsetHeight }
        : { x: window.innerWidth - el.offsetWidth - 24, y: window.innerHeight - el.offsetHeight - 24 };
    setPos((p) => clamp(p ?? start));
  }, [isSmall, clamp]);

  useEffect(() => {
    const onResize = () => setPos((p) => (p ? clamp(p) : p));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [clamp]);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (isSmall || !pos || e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button')) return;
    dragOffset.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragOffset.current) return;
    setPos(clamp({ x: e.clientX - dragOffset.current.x, y: e.clientY - dragOffset.current.y }));
  };

  const endDrag = () => {
    if (!dragOffset.current) return;
    dragOffset.current = null;
    setDragging(false);
  };

  const onHandleKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (isSmall || !pos) return;
    const step = e.shiftKey ? 48 : 16;
    const delta: Record<string, Pos> = {
      ArrowLeft: { x: -step, y: 0 },
      ArrowRight: { x: step, y: 0 },
      ArrowUp: { x: 0, y: -step },
      ArrowDown: { x: 0, y: step },
    };
    const d = delta[e.key];
    if (!d) return;
    e.preventDefault();
    const next = clamp({ x: pos.x + d.x, y: pos.y + d.y });
    setPos(next);
  };

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-labelledby="help-title"
      style={!isSmall && pos ? { left: pos.x, top: pos.y } : undefined}
      className={cn(
        'fixed z-[60] flex max-h-[70vh] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-indigo-950/20',
        isSmall ? 'inset-x-3 bottom-3' : 'w-96',
        !isSmall && !pos && 'invisible',
        dragging && 'select-none',
      )}
    >
      <div
        tabIndex={isSmall ? undefined : 0}
        aria-label={isSmall ? undefined : 'Help window. Drag, or use the arrow keys, to move it.'}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onHandleKey}
        className={cn(
          'flex shrink-0 items-center gap-2 border-b border-slate-100 bg-brand-50/70 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-300',
          !isSmall && (dragging ? 'cursor-grabbing' : 'cursor-grab'),
        )}
      >
        <CircleHelp size={16} className="shrink-0 text-brand-600" />
        <p id="help-title" className="flex-1 truncate text-sm font-semibold text-ink">
          Help <span className="font-normal text-slate-400">·</span> {topic.title}
        </p>
        {!isSmall && <GripHorizontal size={16} className="shrink-0 text-slate-400" aria-hidden />}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close help"
          className="rounded-md p-1 text-slate-500 hover:bg-white hover:text-slate-900"
        >
          <X size={16} />
        </button>
      </div>

      <div key={topic.title} className="overflow-y-auto px-4 py-3.5">
        <p className="text-sm text-slate-600">{topic.intro}</p>
        <ul className="mt-3 space-y-3">
          {topic.tips.map((tip) => (
            <li key={tip.title}>
              <p className="text-sm font-medium text-ink">{tip.title}</p>
              <p className="mt-0.5 text-sm text-slate-600">{tip.body}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="shrink-0 border-t border-slate-100 bg-slate-50 px-4 py-2 text-xs text-slate-500">
        <kbd className="rounded border border-slate-300 bg-white px-1 font-sans">/</kbd> search ·{' '}
        <kbd className="rounded border border-slate-300 bg-white px-1 font-sans">?</kbd> toggle help ·{' '}
        <kbd className="rounded border border-slate-300 bg-white px-1 font-sans">Esc</kbd> close
      </div>
    </div>
  );
}
