import { USE_MOCK } from '@/config/app';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeftRight, LogOut, Menu, X } from 'lucide-react';
import { toast } from 'sonner';
import { Logo } from '@/shared/components/Logo';
import { cn } from '@/shared/components/cn';
import { demoStore, useDemoStore } from '@/core/demoStore';
import { useSession } from '@/core/session';
import { ButtonLink } from '../ui';

export const PUBLIC_NAV = [
  { to: '/explore', label: 'Explorează creatori' },
  { to: '/how-it-works', label: 'Cum funcționează' },
  { to: '/pricing', label: 'Prețuri' },
  { to: '/contact', label: 'Contact' },
  { to: '/demo', label: 'Hub Demo' },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'inline-flex min-h-11 items-center rounded-sm px-3 text-[15px] font-medium transition-colors hover:text-primary',
    isActive ? 'text-primary' : 'text-ondark',
  );

export function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { session, switchRole, logout } = useSession();
  useDemoStore();

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const unreadBrand = USE_MOCK ? (demoStore.getBrandBadges().notifications ?? 0) : 0;
  const unreadCreator = USE_MOCK ? (demoStore.getCreatorBadges().notifications ?? 0) : 0;

  const handleSwitch = (target: 'brand' | 'creator') => {
    if (session.role === target) { switchRole(target); navigate(`/${target}/dashboard`); } else { toast.info('Autentifica-te cu un cont pentru acest rol.'); navigate('/login'); }
  };

  const handleLogout = async () => {
    try { await logout(); } catch { toast.error("Deconectarea a esuat."); return; }
    toast.info('Te-ai deconectat.');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line-dark bg-canvas">
      <div className="container-page flex h-16 items-center justify-between gap-4 lg:h-[72px]">
        <Logo />
        <nav aria-label="Navigare principală" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {PUBLIC_NAV.map((n) => (
              <li key={n.to}>
                <NavLink to={n.to} className={linkClass}>
                  {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {session.role === 'guest' && (
            <>
              <ButtonLink to="/login" variant="ghostDark">
                Autentificare
              </ButtonLink>
              <ButtonLink to="/register" variant="light">
                Creează cont
              </ButtonLink>
            </>
          )}
          {session.role === 'brand' && (
            <>
              <button
                type="button"
                onClick={() => handleSwitch('creator')}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-control px-3 text-caption font-semibold text-ondark-muted transition-colors hover:bg-canvas-soft hover:text-ondark"
              >
                <ArrowLeftRight className="h-4 w-4" aria-hidden />
                Panou Creator
              </button>
              <ButtonLink to="/brand/dashboard" variant="light">
                Panou Brand{unreadBrand > 0 ? ` (${unreadBrand})` : ''}
              </ButtonLink>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-11 w-11 items-center justify-center rounded-control text-ondark-muted transition-colors hover:bg-canvas-soft hover:text-ondark"
                aria-label="Deconectare"
                title="Deconectare"
              >
                <LogOut className="h-4 w-4" aria-hidden />
              </button>
            </>
          )}
          {session.role === 'creator' && (
            <>
              <button
                type="button"
                onClick={() => handleSwitch('brand')}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-control px-3 text-caption font-semibold text-ondark-muted transition-colors hover:bg-canvas-soft hover:text-ondark"
              >
                <ArrowLeftRight className="h-4 w-4" aria-hidden />
                Panou Brand
              </button>
              <ButtonLink to="/creator/dashboard" variant="light">
                Panou Creator{unreadCreator > 0 ? ` (${unreadCreator})` : ''}
              </ButtonLink>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-11 w-11 items-center justify-center rounded-control text-ondark-muted transition-colors hover:bg-canvas-soft hover:text-ondark"
                aria-label="Deconectare"
                title="Deconectare"
              >
                <LogOut className="h-4 w-4" aria-hidden />
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-control text-ondark hover:bg-canvas-soft lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Închide meniul' : 'Deschide meniul'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Navigare mobilă" className="border-t border-line-dark bg-canvas-soft lg:hidden">
          <ul className="container-page flex flex-col py-3">
            {PUBLIC_NAV.map((n) => (
              <li key={n.to}>
                <NavLink to={n.to} className={linkClass}>
                  {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="container-page grid grid-cols-2 gap-3 pb-5">
            {session.role === 'guest' ? (
              <>
                <ButtonLink to="/login" variant="outlineDark">
                  Autentificare
                </ButtonLink>
                <ButtonLink to="/register" variant="light">
                  Creează cont
                </ButtonLink>
              </>
            ) : (
              <>
                <Link
                  to={session.role === 'brand' ? '/brand/dashboard' : '/creator/dashboard'}
                  className="inline-flex min-h-11 items-center justify-center rounded-control bg-surface px-4 text-[15px] font-semibold text-onlight"
                >
                  {session.role === 'brand' ? 'Panou Brand' : 'Panou Creator'}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex min-h-11 items-center justify-center rounded-control border border-ondark-muted px-4 text-[15px] font-semibold text-ondark"
                >
                  Deconectare
                </button>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
