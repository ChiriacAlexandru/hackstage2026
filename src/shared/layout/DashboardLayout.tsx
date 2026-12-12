import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeftRight, Bell, Compass, FlaskConical, LogOut, Menu, RotateCcw, Sparkles, X } from 'lucide-react';
import { toast } from 'sonner';
import { USE_MOCK } from '@/config/app';
import { demoStore, useDemoStore } from '@/core/demoStore';
import { useSession } from '@/core/session';
import { useDemoState, type DemoState } from '@/shared/hooks/useResource';
import { Avatar, Logo, cn } from '@/shared/components';
import type { NavItem } from './nav';

/** Layout comun unificat pentru Brand și Creator Dashboard: sidebar 248px pe desktop, drawer pe mobil (DESIGN §4, §5). */
export function DashboardLayout({
  role,
  nav,
  areaLabel,
}: {
  role: 'brand' | 'creator';
  nav: Array<{ group: string; items: NavItem[] }>;
  areaLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const mainRef = useRef<HTMLElement>(null);

  const store = useDemoStore();
  const { session, switchRole, logout } = useSession();

  const badges = role === 'brand' ? demoStore.getBrandBadges() : demoStore.getCreatorBadges();
  const userName = role === 'brand' ? store.company.name : store.creatorProfile.displayName;
  const userRoleLabel = role === 'brand' ? 'Brand' : 'Creator';
  const unreadNotifications = badges.notifications ?? 0;

  // Sincronizăm rolul sesiunii cu portalul curent dacă utilizatorul navighează direct prin URL
  useEffect(() => {
    if (session.role !== role) {
      switchRole(role);
    }
  }, [role, session.role, switchRole]);

  useEffect(() => {
    setOpen(false);
    mainRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [open]);

  const otherRole = role === 'brand' ? 'creator' : 'brand';
  const handleSwitchPortal = () => {
    switchRole(otherRole);
    navigate(`/${otherRole}/dashboard`);
    toast.info(`Ai comutat pe panoul ${otherRole === 'brand' ? 'Brand' : 'Creator'}.`);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.info('Te-ai deconectat din sesiunea demo.');
  };

  const sidebar = (inDrawer = false) => (
    <nav aria-label={areaLabel} className="flex h-full flex-col overflow-y-auto bg-background-secondary px-3 py-5">
      <div className={cn('mb-6 flex items-center justify-between gap-2 px-3', inDrawer && 'pr-12')}>
        <Logo to="/" />
        <span className="shrink-0 rounded-pill bg-primary px-2 py-0.5 text-caption font-semibold text-on-light">
          {userRoleLabel}
        </span>
      </div>

      <div className="flex-1">
        {nav.map((g) => (
          <div key={g.group} className="mb-5">
            <p className="mb-1 px-3 text-caption font-semibold text-muted-dark">{g.group}</p>
            <ul className="space-y-0.5">
              {g.items.map(({ to, label, icon: Icon, badgeKey }) => {
                const count = badgeKey ? badges[badgeKey] : undefined;
                return (
                  <li key={to}>
                    <NavLink
                      to={to}
                      className={({ isActive }) =>
                        cn(
                          'flex min-h-11 items-center gap-3 rounded-control px-3 text-body font-medium transition-ui',
                          isActive ? 'bg-primary text-on-light font-semibold' : 'text-on-dark hover:bg-background',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon size={20} strokeWidth={1.75} aria-hidden />
                          <span className="flex-1 truncate">{label}</span>
                          {!!count && (
                            <span
                              className={cn(
                                'rounded-pill px-2 text-caption font-semibold',
                                isActive ? 'bg-on-light text-on-dark' : 'bg-primary text-on-light',
                              )}
                            >
                              {count}
                              <span className="sr-only"> noi</span>
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-1 border-t border-border-dark pt-4">
        <Link
          to="/explore"
          className="flex min-h-11 items-center gap-3 rounded-control px-3 text-caption font-medium text-muted-dark transition-ui hover:bg-background hover:text-on-dark"
        >
          <Compass size={18} strokeWidth={1.75} aria-hidden />
          <span className="truncate">Marketplace public</span>
        </Link>
        <Link
          to="/demo"
          className="flex min-h-11 items-center gap-3 rounded-control px-3 text-caption font-medium text-muted-dark transition-ui hover:bg-background hover:text-on-dark"
        >
          <Sparkles size={18} strokeWidth={1.75} aria-hidden />
          <span className="truncate">Hub Demo & Fluxuri</span>
        </Link>
        <button
          type="button"
          onClick={handleSwitchPortal}
          className="flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left text-caption font-medium text-muted-dark transition-ui hover:bg-background hover:text-on-dark"
        >
          <ArrowLeftRight size={18} strokeWidth={1.75} aria-hidden />
          <span className="truncate">Comută pe {otherRole === 'brand' ? 'Brand' : 'Creator'}</span>
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left text-caption font-medium text-muted-dark transition-ui hover:bg-background hover:text-on-dark"
        >
          <LogOut size={18} strokeWidth={1.75} aria-hidden />
          <span className="truncate">Deconectare</span>
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-dvh lg:pl-[248px]">
      <a href="#main" className="sr-only-focusable fixed left-4 top-4 z-[60] rounded-control bg-surface px-4 py-3 font-semibold text-on-light">
        Sari la conținut
      </a>
      <aside className="fixed inset-y-0 left-0 hidden w-[248px] lg:block">{sidebar()}</aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Meniu de navigare">
          <div className="absolute inset-0 bg-background/80" onClick={() => setOpen(false)} aria-hidden />
          <div className="relative h-full w-[min(85vw,300px)]">
            {sidebar(true)}
            <button
              onClick={() => setOpen(false)}
              className="absolute right-2 top-3 inline-flex size-11 items-center justify-center rounded-control text-on-dark hover:bg-background"
              aria-label="Închide meniul"
            >
              <X size={20} aria-hidden />
            </button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 flex min-h-16 items-center gap-2 border-b border-border-dark bg-background px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => setOpen(true)}
          className="-ml-2 inline-flex size-11 items-center justify-center rounded-control text-on-dark hover:bg-background-secondary lg:hidden"
          aria-label="Deschide meniul"
          aria-expanded={open}
        >
          <Menu size={22} aria-hidden />
        </button>
        <div className="lg:hidden">
          <Logo to="/" compact />
        </div>

        {/* Portal Switcher rapid pe desktop */}
        <div className="hidden items-center gap-1 rounded-control border border-border-dark bg-background-secondary p-1 md:flex" aria-label="Comutare rapidă portal">
          <Link
            to="/explore"
            className="inline-flex min-h-9 items-center rounded-sm px-2.5 text-caption font-medium text-muted-dark transition-ui hover:text-on-dark"
          >
            Public
          </Link>
          <button
            type="button"
            onClick={() => { switchRole('brand'); navigate('/brand/dashboard'); }}
            className={cn(
              'inline-flex min-h-9 items-center rounded-sm px-2.5 text-caption font-semibold transition-ui',
              role === 'brand' ? 'bg-primary text-on-light' : 'text-muted-dark hover:text-on-dark',
            )}
          >
            Brand
          </button>
          <button
            type="button"
            onClick={() => { switchRole('creator'); navigate('/creator/dashboard'); }}
            className={cn(
              'inline-flex min-h-9 items-center rounded-sm px-2.5 text-caption font-semibold transition-ui',
              role === 'creator' ? 'bg-primary text-on-light' : 'text-muted-dark hover:text-on-dark',
            )}
          >
            Creator
          </button>
        </div>

        <div className="ml-auto flex items-center gap-2">
          {USE_MOCK && <DemoStateSwitcher />}
          <Link
            to={`/${role}/notifications`}
            className="relative inline-flex size-11 items-center justify-center rounded-control text-on-dark transition-ui hover:bg-background-secondary"
            aria-label={`Notificări (${unreadNotifications} necitite)`}
          >
            <Bell size={20} strokeWidth={1.75} aria-hidden />
            {unreadNotifications > 0 && (
              <span className="absolute right-1.5 top-1.5 inline-flex min-w-4 items-center justify-center rounded-pill bg-primary px-1 text-[11px] font-bold leading-4 text-on-light">
                {unreadNotifications}
              </span>
            )}
          </Link>
          <div className="flex items-center gap-2 pl-1">
            <Avatar name={userName} size={36} />
            <div className="hidden leading-tight sm:block">
              <p className="max-w-[140px] truncate text-caption font-semibold">{userName}</p>
              <p className="text-caption text-muted-dark">{userRoleLabel}</p>
            </div>
          </div>
        </div>
      </header>

      <main id="main" ref={mainRef} tabIndex={-1} className="mx-auto w-full max-w-[1280px] px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8">
        <Outlet />
      </main>
    </div>
  );
}

/** Doar în modul demo: forțează starea paginilor și permite resetarea datelor demo. */
function DemoStateSwitcher() {
  const { demoState, setDemoState } = useDemoState();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const opts: Array<[DemoState, string]> = [
    ['live', 'Date demo'],
    ['loading', 'Încărcare'],
    ['empty', 'Gol'],
    ['error', 'Eroare'],
  ];

  const resetDemo = () => {
    demoStore.resetDemoData();
    setDemoState('live');
    toast.success('Datele demo au fost resetate la starea inițială.');
    navigate(pathname, { replace: true });
    window.location.reload();
  };

  return (
    <div className="flex items-center gap-1.5">
      <label className="flex items-center gap-1.5 text-caption text-muted-dark">
        <FlaskConical size={16} aria-hidden />
        <span className="hidden xl:inline">Stare demo</span>
        <select
          value={demoState}
          onChange={(e) => setDemoState(e.target.value as DemoState)}
          className="min-h-11 rounded-control border border-muted-dark bg-background px-2 text-caption font-semibold text-on-dark"
          aria-label="Stare demo a paginii"
        >
          {opts.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        onClick={resetDemo}
        title="Resetează datele demo"
        aria-label="Resetează datele demo"
        className="inline-flex size-11 items-center justify-center rounded-control border border-border-dark text-muted-dark transition-ui hover:bg-background-secondary hover:text-on-dark"
      >
        <RotateCcw size={16} aria-hidden />
      </button>
    </div>
  );
}

export function Section({ children }: { children: ReactNode }) {
  return <section className="space-y-6">{children}</section>;
}
