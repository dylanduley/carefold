import type { LucideIcon } from 'lucide-react';
import {
  CalendarClock,
  ChartColumn,
  CircleHelp,
  ClipboardList,
  FlaskConical,
  House,
  Inbox,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router';
import { cn } from '../lib/cn';
import { Logo } from './Logo';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const MAIN: NavItem[] = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/patients', label: 'Patients', icon: Users },
  { to: '/appointments', label: 'Appointments', icon: CalendarClock },
  { to: '/encounters', label: 'Encounters', icon: ClipboardList },
  { to: '/results', label: 'Lab Results', icon: FlaskConical },
  { to: '/inbox', label: 'Inbox', icon: Inbox },
  { to: '/providers', label: 'Providers', icon: Stethoscope },
  { to: '/reports', label: 'Reports', icon: ChartColumn },
];

const ACTIVE = 'bg-white text-brand-700 shadow-sm ring-1 ring-brand-200';
const INACTIVE = 'text-slate-700 hover:bg-white/60 hover:text-slate-900';

const itemClass = (collapsed: boolean) =>
  cn(
    'flex w-full items-center gap-3 whitespace-nowrap rounded-lg py-2 text-sm font-medium transition-colors',
    collapsed ? 'justify-center px-0' : 'px-3',
  );

function SidebarLink({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      title={collapsed ? item.label : undefined}
      aria-label={collapsed ? item.label : undefined}
      className={({ isActive }) =>
cn(itemClass(collapsed), isActive ? ACTIVE : INACTIVE)
      }
    >
      <Icon size={19} strokeWidth={1.8} className="shrink-0" />
      {!collapsed && <span className="flex-1">{item.label}</span>}
    </NavLink>
  );
}

export function Sidebar({
  isDesktop,
  collapsed,
  drawerOpen,
  onCloseDrawer,
  helpOpen,
  onToggleHelp,
}: {
  isDesktop: boolean;
  collapsed: boolean;
  drawerOpen: boolean;
  onCloseDrawer: () => void;
  helpOpen: boolean;
  onToggleHelp: () => void;
}) {
  return (
    <>
      <div
        aria-hidden
        onClick={onCloseDrawer}
        className={cn(
          'fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[2px] transition-opacity duration-200 lg:hidden',
          drawerOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />

      <aside
        id="app-sidebar"
        aria-label="Sidebar"
        inert={!isDesktop && !drawerOpen}
        className={cn(
          'login-bg isolate flex shrink-0 flex-col overflow-hidden border-r border-slate-200/70',
          'fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] shadow-xl transition-transform duration-200 ease-out',
          drawerOpen ? 'translate-x-0' : '-translate-x-full',
          'lg:relative lg:z-auto lg:max-w-none lg:translate-x-0 lg:shadow-none lg:transition-[width]',
          collapsed ? 'lg:w-16' : 'lg:w-56',
        )}
      >
        <div aria-hidden className="absolute inset-0 -z-10 bg-white/[0.88] backdrop-blur-3xl" />

        <div
          className={cn(
            'flex h-12 shrink-0 items-center justify-between',
            collapsed ? 'lg:justify-center' : 'px-4',
          )}
        >
          <Logo collapsed={collapsed} />
          <button
            onClick={onCloseDrawer}
            aria-label="Close menu"
            className="rounded-md p-1.5 text-slate-600 hover:bg-white/60 hover:text-slate-900 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="mt-2 flex-1 space-y-1.5 overflow-y-auto overflow-x-hidden px-2.5 py-1" aria-label="Main">
          {MAIN.map((item) => (
            <SidebarLink key={item.to} item={item} collapsed={collapsed} />
          ))}
        </nav>

        <div className="space-y-1.5 px-2.5 pb-3">
          <button
            id="sidebar-help-button"
            type="button"
            onClick={onToggleHelp}
            aria-pressed={helpOpen}
            aria-label={collapsed ? 'Help' : undefined}
            title={collapsed ? 'Help (?)' : 'Help (press ?)'}
            className={cn(itemClass(collapsed), helpOpen ? ACTIVE : INACTIVE)}
          >
            <CircleHelp size={19} strokeWidth={1.8} className="shrink-0" />
            {!collapsed && <span className="flex-1 text-left">Help</span>}
            {!collapsed && (
              <kbd className="rounded border border-slate-300/80 bg-white/70 px-1.5 font-sans text-[11px] leading-4 text-slate-500">
                ?
              </kbd>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
