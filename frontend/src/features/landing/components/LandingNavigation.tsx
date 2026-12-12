import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from '@/shared/components/Logo';
import { useSession } from '@/core/session';
import { accountHome } from '@/config/app';
import { SCENES } from '../config/scenes';
import { exp } from '../experience/state';
import { scrollToElement, scrollToProgress, subscribe } from '../experience/clock';

const LINKS = [
  { to: '/register/brand', label: 'Pentru branduri' },
  { to: '/register/creator', label: 'Pentru creatori' },
  { to: '/how-it-works', label: 'Cum funcționează' },
  { to: '/explore', label: 'Creatori' },
  { to: '/pricing', label: 'Prețuri' },
];

interface Props { rootRef: React.RefObject<HTMLElement | null>; footerRef: React.RefObject<HTMLElement | null>; cinematic: boolean; }

export function LandingNavigation({ rootRef, footerRef, cinematic }: Props) {
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLSpanElement>(null);
  const dots = useRef<(HTMLButtonElement | null)[]>([]);
  const { session } = useSession();
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k);
  }, [open]);

  useEffect(() => {
    if (!cinematic) return;
    let theme = '';
    return subscribe((p) => {
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      const t = exp.dark < 0.5 ? 'light' : 'dark';
      if (t !== theme && rootRef.current) { theme = t; rootRef.current.dataset.theme = t; }
      let active = 0; SCENES.forEach((s, i) => { if (p >= s.at - 0.02) active = i; });
      dots.current.forEach((d, i) => d?.toggleAttribute('data-active', i === active));
    });
  }, [cinematic, rootRef]);

  const authed = session.role !== 'guest';
  const destination = session.role === 'guest' ? '/login' : accountHome(session.role);
  const accountLabel = session.role === 'brand' ? 'Creează videoclip' : 'Panoul meu';
  return (
    <>
      <header className="lp-nav">
        <div className="lp-nav__bar">
          <Logo tone="dark" className="lp-nav__logo" />
          <nav aria-label="Principal" className="lp-nav__links">
            {LINKS.map((l) => <Link key={l.to} to={l.to} className="lp-link">{l.label}</Link>)}
          </nav>
          <div className="lp-nav__right">
            {cinematic && (
              <button type="button" className="lp-skip lp-nav__signin" onClick={() => footerRef.current && scrollToElement(footerRef.current)}>
                Sari experiența
              </button>
            )}
            {authed ? (
              <Link to={destination} className="lp-pill lp-nav__signin">{accountLabel}</Link>
            ) : (
              <>
                <Link to="/login" className="lp-link lp-nav__signin">Autentificare</Link>
                <Link to="/register" className="lp-pill lp-nav__signin">Începe acum</Link>
              </>
            )}
            <button type="button" className="lp-burger" aria-expanded={open} aria-controls="lp-menu" onClick={() => setOpen((o) => !o)}>
              {open ? <X aria-hidden /> : <Menu aria-hidden />}
              <span className="sr-only">{open ? 'Închide meniul' : 'Deschide meniul'}</span>
            </button>
          </div>
        </div>
        {cinematic && <span className="lp-nav__progress" aria-hidden><span ref={bar} /></span>}
        {open && (
          <div id="lp-menu" className="lp-menu">
            {LINKS.map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}
            {authed ? <Link to={destination}>{accountLabel}</Link> : <><Link to="/login">Autentificare</Link><Link to="/register">Începe acum</Link></>}
            {cinematic && <button type="button" onClick={() => { setOpen(false); footerRef.current && scrollToElement(footerRef.current); }}>Sari experiența</button>}
          </div>
        )}
      </header>
      {cinematic && (
        <nav className="lp-dots" aria-label="Scene">
          {SCENES.map((s, i) => (
            <button key={s.id} ref={(el) => { dots.current[i] = el; }} type="button" onClick={() => scrollToProgress(s.at)} aria-label={s.label}>
              <span>{s.label}</span><i />
            </button>
          ))}
        </nav>
      )}
    </>
  );
}
