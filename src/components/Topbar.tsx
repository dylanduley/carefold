import type { LucideIcon } from 'lucide-react';
import { Bell, ChevronDown, FlaskConical, Inbox, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Search, Settings } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { labResults, messages } from '../data/mock';
import { useAuth } from '../lib/auth';
import { cn } from '../lib/cn';
import { timeAgo } from '../lib/format';
import { markAllNotificationsRead, markNotificationRead, useNotifications } from '../lib/notifications';
import { Avatar } from './ui';

function Counter({ to, icon: Icon, label, value }: { to: string; icon: LucideIcon; label: string; value: number }) {
  return (
    <Link
      to={to}
      title={label}
      aria-label={`${label}: ${value}`}
      className="flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    >
      <Icon size={16} strokeWidth={1.8} />
      {value}
    </Link>
  );
}

function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);
  return ref;
}

function NotificationsMenu() {
  const { items, unread } = useNotifications();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [menuTop, setMenuTop] = useState(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const ref = useDismiss(open, close);

  const toggle = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) setMenuTop(rect.bottom + 8);
    setOpen((o) => !o);
  };

  const openItem = (id: string, to?: string) => {
    markNotificationRead(id);
    if (to) {
      setOpen(false);
      navigate(to);
    }
  };

  return (
    <div ref={ref} className="sm:relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        title={unread ? `${unread} unread notifications` : 'Notifications'}
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        className={cn(
          'relative rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900',
          open && 'bg-slate-100 text-slate-900',
        )}
      >
        <Bell size={18} strokeWidth={1.8} />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Notifications"
          style={{ '--menu-top': `${menuTop}px` } as CSSProperties}
          className="fixed inset-x-3 top-(--menu-top) z-50 flex max-h-[calc(100dvh-var(--menu-top)-12px)] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:max-h-none sm:w-96 sm:shadow-lg"
        >
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-semibold text-ink">
              Notifications
              {unread > 0 && <span className="ml-1.5 font-normal text-slate-500">· {unread} unread</span>}
            </p>
            <button
              type="button"
              onClick={markAllNotificationsRead}
              disabled={!unread}
              className="text-xs font-medium text-brand-700 hover:text-brand-900 disabled:cursor-default disabled:text-slate-400"
            >
              Mark all as read
            </button>
          </div>
          <ul className="min-h-0 divide-y divide-slate-100 overflow-y-auto overscroll-contain sm:max-h-96">
            {items.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => openItem(n.id, n.to)}
                  className={cn(
                    'flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50',
                    !n.read && 'bg-brand-50/60 hover:bg-brand-50',
                  )}
                >
                  <span
                    className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-brand-600')}
                  />
                  <span className="min-w-0 flex-1">
                    <span className={cn('block text-sm text-ink', !n.read && 'font-semibold')}>{n.title}</span>
                    <span className="mt-0.5 block text-sm text-slate-600">{n.body}</span>
                    <span className="mt-1 block text-xs text-slate-400">{timeAgo(n.time)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function AccountMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ref = useDismiss(open, close);

  if (!user) return null;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className={cn(
          'flex items-center gap-1 rounded-full p-0.5 pr-1.5 transition-colors hover:bg-slate-100',
          open && 'bg-slate-100',
        )}
      >
        <Avatar name={user.name} size="sm" />
        <ChevronDown size={14} className={cn('text-slate-500 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg"
        >
          <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
            <Avatar name={user.name} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
              <p className="text-xs text-slate-400">{user.role}</p>
            </div>
          </div>
          <div className="p-1.5">
            <Link
              to="/settings"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-slate-700 hover:bg-slate-100"
            >
              <Settings size={16} className="text-slate-500" /> Settings
            </Link>
            <button
              role="menuitem"
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-slate-700 hover:bg-slate-100"
            >
              <LogOut size={16} className="text-slate-500" /> Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function Topbar({
  isDesktop,
  sidebarCollapsed,
  onMenuClick,
}: {
  isDesktop: boolean;
  sidebarCollapsed: boolean;
  onMenuClick: () => void;
}) {
  const menuLabel = isDesktop ? (sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar') : 'Open menu';
  const MenuIcon = isDesktop ? (sidebarCollapsed ? PanelLeftOpen : PanelLeftClose) : Menu;

  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (e.key === '/' && !typing) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/patients?q=${encodeURIComponent(q)}` : '/patients');
  };

  const toReview = labResults.filter((l) => !l.reviewed).length;
  const openMessages = messages.filter((m) => m.status !== 'Closed').length;

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-3 sm:gap-4 sm:px-5">
      <button
        onClick={onMenuClick}
        aria-label={menuLabel}
        title={menuLabel}
        aria-controls="app-sidebar"
        aria-expanded={isDesktop ? !sidebarCollapsed : undefined}
        className="-ml-1 shrink-0 rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      >
        <MenuIcon size={20} strokeWidth={1.8} />
      </button>
      <form onSubmit={submit} className="min-w-0 flex-1 sm:mx-auto sm:max-w-xl" role="search">
        <label className="relative block">
          <span className="sr-only">Search patients</span>
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
            size={16}
          />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search patients by name or MRN…"
            className="h-8 w-full rounded-md border border-slate-300 bg-white pl-8 pr-3 text-sm sm:pr-9 outline-none placeholder:text-slate-400 focus:border-brand-500 focus:ring-3 focus:ring-brand-100"
          />
          <kbd className="absolute right-2 top-1/2 hidden sm:block -translate-y-1/2 rounded border border-slate-300 px-1.5 font-sans text-[11px] leading-4 text-slate-500">
            /
          </kbd>
        </label>
      </form>

      <div className="flex shrink-0 items-center gap-0.5">
        <div className="hidden items-center gap-0.5 sm:flex">
        <Counter to="/results" icon={FlaskConical} label="Results to review" value={toReview} />
        <Counter to="/inbox" icon={Inbox} label="Open messages" value={openMessages} />
        </div>
        <NotificationsMenu />
        <span className="mx-1.5 h-5 w-px bg-slate-200 sm:mx-2" />
        <AccountMenu />
      </div>
    </header>
  );
}
