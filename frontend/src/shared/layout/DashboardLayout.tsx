import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Compass, LogOut, Menu, X } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/core/session';
import { Avatar, Logo, cn } from '@/shared/components';
import type { NavItem } from './nav';
import './dashboard-theme.css';
import { DashboardAurora } from './DashboardAurora';
import { DashSectionContext, type DashSection } from './dashContext';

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

  const { session, logout } = useSession();
  const userName = session.displayName || session.email || '';
  const userRoleLabel = role === 'brand' ? 'Brand' : 'Creator';

  // current section ("02 / PROFIL ȘI ANALIZĂ") + page, longest matching route wins
  const allItems = nav.flatMap((g, gi) => g.items.map((it) => ({ ...it, gi, group: g.group })));
  const current = allItems
    .filter((it) => pathname === it.to || pathname.startsWith(it.to + '/'))
    .sort((a, b) => b.to.length - a.to.length)[0];
  const section: DashSection | null = current ? { index: current.gi, label: current.group.toUpperCase(), page: current.label, role } : null;
  const hasLongerSibling = (to: string) => allItems.some((it) => it.to !== to && it.to.startsWith(to + '/'));

  // spotlight that follows the pointer on cards (CSS reads --mx / --my)
  useEffect(() => {
    const el = mainRef.current;
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let tilted: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>('.dash-card, .dash-journey a');
      if (tilted && tilted !== card) { tilted.style.removeProperty('--rx'); tilted.style.removeProperty('--ry'); tilted = null; }
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
      if (r.width < 560 && r.height < 380) { // 3D tilt only on compact cards, never on forms
        card.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`);
        card.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 9}deg`);
        tilted = card;
      }
    };
    const leave = () => { if (tilted) { tilted.style.removeProperty('--rx'); tilted.style.removeProperty('--ry'); tilted = null; } };
    el.addEventListener('pointerleave', leave);
    el.addEventListener('pointermove', move, { passive: true });
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, []);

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

  const handleLogout = async () => {
    try { await logout(); } catch { toast.error("Deconectarea a esuat."); return; }
    navigate('/');
    toast.info('Te-ai deconectat.');
  };

  const sidebar = (inDrawer = false) => (
    <nav aria-label={areaLabel} className="dash-side dash-nav flex h-full flex-col overflow-y-auto bg-background-secondary px-3 py-5">
      <div className={cn('mb-6 flex items-center justify-between gap-2 px-3', inDrawer && 'pr-12')}>
        <Logo to="/" />
      </div>

      <p className="dash-role mb-5 ml-3 mr-auto w-fit rounded-pill px-2.5 py-0.5">{userRoleLabel} · spațiu de lucru</p>

      <div className="flex-1">
        {nav.map((g) => (
          <div key={g.group} className="mb-5">
            <p className="dash-group mb-2 px-3">{g.group}</p>
            <ul className="space-y-0.5">
              {g.items.map(({ to, label, icon: Icon }) => {

                return (
                  <li key={to}>
                    <NavLink
                      to={to}
                      end={hasLongerSibling(to)}
                      className={({ isActive }) =>
                        cn(
                          'dash-link flex min-h-11 items-center gap-3 rounded-control px-3 text-body font-medium transition-ui',
                          isActive ? 'bg-primary text-on-light font-semibold' : 'text-on-dark hover:bg-background',
                        )
                      }
                    >
                      {() => (
                        <>
                          <Icon size={20} strokeWidth={1.75} aria-hidden />
                          <span className="flex-1 truncate">{label}</span>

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
    <div className="dash min-h-dvh lg:pl-[248px]">
      <DashboardAurora />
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

      <header className="dash-top sticky top-0 z-30 flex min-h-16 items-center gap-2 border-b border-border-dark bg-background px-4 sm:px-6 lg:px-8">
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

        {section && (
          <p className="dash-crumb hidden sm:block" aria-hidden>
            <i />{userRoleLabel} <b>/</b> <span>{section.page}</span>
          </p>
        )}
        <div className="ml-auto flex items-center gap-2">

          <div className="flex items-center gap-2 pl-1">
            <Avatar className="size-9" src={session.avatar} name={userName} size={36} />
            <div className="hidden leading-tight sm:block">
              <p className="max-w-[140px] truncate text-caption font-semibold">{userName}</p>
              <p className="text-caption text-muted-dark">{userRoleLabel}</p>
            </div>
          </div>
        </div>
      </header>

      <main id="main" ref={mainRef} tabIndex={-1} className="mx-auto w-full max-w-[1280px] px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8">
        <DashSectionContext.Provider value={section}>
          <div key={pathname} className="dash-page">
            <Outlet />
          </div>
        </DashSectionContext.Provider>
      </main>
    </div>
  );
}

export function Section({ children }: { children: ReactNode }) {
  return <section className="space-y-6">{children}</section>;
}