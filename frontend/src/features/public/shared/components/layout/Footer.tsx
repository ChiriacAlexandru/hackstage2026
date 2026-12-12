import { Link } from 'react-router-dom';
import { APP_NAME } from '@/config/app';
import { Logo } from '@/shared/components/Logo';

const COLS = [
  {
    title: 'Platformă',
    links: [
      ['/explore', 'Explorează creatori'],
      ['/explore/search', 'Căutare avansată'],
      ['/how-it-works', 'Cum funcționează'],
      ['/pricing', 'Prețuri și comisioane'],
      ['/demo', 'Hub Demo'],
    ],
  },
  {
    title: 'Cont & Panouri',
    links: [
      ['/brand/dashboard', 'Panou Brand'],
      ['/creator/dashboard', 'Panou Creator'],
      ['/register/brand', 'Cont de brand'],
      ['/register/creator', 'Cont de creator'],
      ['/login', 'Autentificare'],
    ],
  },
  {
    title: 'Suport & Legal',
    links: [
      ['/contact', 'Contact'],
      ['/faq', 'Întrebări frecvente'],
      ['/legal#termeni', 'Termeni'],
      ['/legal#confidentialitate', 'Confidențialitate'],
      ['/legal#licentiere-ai', 'Licențiere AI'],
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-line-dark bg-canvas">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-3 text-[15px] text-ondark-muted">
            Marketplace de creatori cu analiză AI și reclame generate doar cu acordul creatorului.
          </p>
        </div>
        {COLS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="text-sm font-semibold text-ondark">{col.title}</h2>
            <ul className="mt-3 space-y-1">
              {col.links.map(([to, label]) => (
                <li key={to}>
                  <Link
                    to={to!}
                    className="inline-flex min-h-10 items-center text-[15px] text-ondark-muted hover:text-ondark"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-line-dark">
        <p className="container-page py-5 text-caption text-ondark-muted">
          © {new Date().getFullYear()} {APP_NAME}. Prototip hackathon — conținutul marcat „demo” este fictiv.
        </p>
      </div>
    </footer>
  );
}
