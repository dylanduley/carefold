import { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { useIsDesktop } from '../lib/useMediaQuery';
import { DemoBanner } from './DemoBanner';
import { HelpWindow } from './HelpWindow';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

const SIDEBAR_KEY = 'carefold.sidebar.collapsed';

function readCollapsed() {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === '1';
  } catch {
    return false;
  }
}

export function AppLayout() {
  const isDesktop = useIsDesktop();
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const { pathname, search } = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
    mainRef.current?.scrollTo({ top: 0 });
  }, [pathname, search]);

  useEffect(() => {
    if (isDesktop) setDrawerOpen(false);
  }, [isDesktop]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawerOpen(false);
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [drawerOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
      if (e.key === '?' && !typing) {
        e.preventDefault();
        setHelpOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const closeHelp = useCallback(() => setHelpOpen(false), []);

  const toggleHelp = () => {
    setHelpOpen((o) => !o);
    setDrawerOpen(false);
  };

  const toggleCollapsed = () =>
    setCollapsed((c) => {
      const next = !c;
      try {
        localStorage.setItem(SIDEBAR_KEY, next ? '1' : '0');
      } catch {}
      return next;
    });

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <DemoBanner />
      <div className="flex min-h-0 flex-1">
        <Sidebar
          isDesktop={isDesktop}
          collapsed={isDesktop && collapsed}
          drawerOpen={drawerOpen}
          onCloseDrawer={() => setDrawerOpen(false)}
          helpOpen={helpOpen}
          onToggleHelp={toggleHelp}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar
            isDesktop={isDesktop}
            sidebarCollapsed={collapsed}
            onMenuClick={isDesktop ? toggleCollapsed : () => setDrawerOpen(true)}
          />
          <main ref={mainRef} className="flex-1 overflow-y-auto">
            <div className="mx-auto max-w-7xl px-4 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-4 lg:px-6">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
      {helpOpen && <HelpWindow onClose={closeHelp} />}
    </div>
  );
}
