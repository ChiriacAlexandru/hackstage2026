import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, ArrowUp, ChevronsDown, Menu, X } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/core/session';
import { Logo } from '@/shared/components/Logo';
import { APP_NAME } from '@/config/app';

export const stops = [0, 0.222, 0.421, 0.608, 0.721, 0.88, 1];
export const chapters = [
  'Universe',
  'Discovery',
  'AI matching',
  'Consent',
  'AI studio',
  'Delivery',
  'Campaigns',
];
type Controls = { active: number; goTo: (p: number) => void };
function useDestinations() {
  const {
    session: { role },
  } = useSession();
  return {
    brand: role === 'brand' ? '/brand/campaigns/new' : '/register/brand',
    creator: role === 'creator' ? '/creator/dashboard' : '/register/creator',
    dashboard: role === 'guest' ? '/register' : '/' + role + '/dashboard',
    role,
  };
}

export function Header({ goTo }: Pick<Controls, 'goTo'>) {
  const { brand, creator, dashboard, role } = useDestinations();
  const { logout } = useSession();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);
  return (
    <header
      className="cu-header"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div onClick={() => goTo(0)}>
        <Logo className="cu-logo" />
      </div>
      <button
        className="cu-toggle"
        ref={trigger}
        aria-label={open ? 'Close navigation' : 'Open navigation'}
        aria-expanded={open}
        aria-controls="cu-nav"
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav id="cu-nav" aria-label="Main" data-open={open} onClick={() => setOpen(false)}>
        <div className="cu-links">
          <Link to={brand}>For brands</Link>
          <Link to={creator}>For creators</Link>
          <Link to="/how-it-works">How it works</Link>
          <Link to="/pricing">Pricing</Link>
        </div>
        {role === 'guest' ? (
          <Link className="cu-login" to="/login">
            Sign in
          </Link>
        ) : (
          <button
            className="cu-login"
            onClick={() =>
              void logout().catch(() => toast.error('Sign out failed. Please try again.'))
            }
          >
            Sign out
          </button>
        )}
      </nav>
      <Link data-magnetic className="cu-button cu-start" to={dashboard}>
        {role === 'guest' ? 'Get started' : 'Dashboard'} <ArrowUpRight />
      </Link>
    </header>
  );
}

export function Actions({ final = false }: { final?: boolean }) {
  const { role, brand, creator } = useDestinations();
  const signedCreator = !final && role === 'creator';
  return (
    <div className="cu-actions">
      <Link className="cu-button cu-primary" data-magnetic to={signedCreator ? creator : brand}>
        {signedCreator
          ? 'Creator dashboard'
          : final
            ? 'Start your first campaign'
            : 'Start creating'}
        <ArrowRight />
      </Link>
      <Link className="cu-button cu-outline" data-magnetic to={final ? creator : '/explore'}>
        {final
          ? role === 'creator'
            ? 'Creator dashboard'
            : 'Become a creator'
          : 'Explore creators'}
      </Link>
    </div>
  );
}

export function Rail({ active, goTo }: Controls) {
  const skip = useRef(false);
  useEffect(() => {
    if (active === 6 && skip.current) {
      document.getElementById('cu-end')?.focus({ preventScroll: true });
      skip.current = false;
    }
  }, [active]);
  return (
    <aside className="cu-rail" aria-label="Experience controls">
      <div className="cu-progress">
        <span>0{active + 1}</span>
        <div>
          <i />
        </div>
        <span>07</span>
      </div>
      <button
        className="cu-next"
        onClick={() => goTo(stops[(active + 1) % 7])}
        aria-label={active === 6 ? 'Back to top' : 'Next scene, ' + chapters[active + 1]}
      >
        {active === 6 ? <ArrowUp /> : <ArrowDown />}
        <span>
          {active === 0 ? 'Scroll to explore' : active === 6 ? 'Back to top' : chapters[active + 1]}
        </span>
      </button>
      {active !== 6 && (
        <button
          className="cu-skip"
          onClick={() => {
            skip.current = true;
            window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
          }}
        >
          Skip experience <ChevronsDown size={16} />
        </button>
      )}
    </aside>
  );
}

export function Footer() {
  return (
    <footer className="cu-footer">
      <span>
        © {new Date().getFullYear()} {APP_NAME}
      </span>
      <nav aria-label="Footer">
        <Link to="/explore">Explore</Link>
        <Link to="/faq">FAQ</Link>
        <Link to="/contact">Contact</Link>
        <Link to="/legal#termeni">Terms</Link>
        <Link to="/legal#confidentialitate">Privacy</Link>
        <Link to="/legal#licentiere-ai">AI licensing</Link>
      </nav>
    </footer>
  );
}
