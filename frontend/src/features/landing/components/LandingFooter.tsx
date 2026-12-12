import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { APP_NAME } from '@/config/app';
import { Logo } from '@/shared/components/Logo';

const COLS: [string, [string, string][]][] = [
  ['Platformă', [['/explore', 'Explorează creatori'], ['/how-it-works', 'Cum funcționează'], ['/pricing', 'Prețuri'], ['/demo', 'Hub Demo']]],
  ['Cont', [['/register/brand', 'Cont de brand'], ['/register/creator', 'Cont de creator'], ['/login', 'Autentificare']]],
  ['Suport & legal', [['/contact', 'Contact'], ['/faq', 'Întrebări frecvente'], ['/legal#termeni', 'Termeni'], ['/legal#confidentialitate', 'Confidențialitate'], ['/legal#licentiere-ai', 'Licențiere AI']]],
];

export const LandingFooter = forwardRef<HTMLElement>(function LandingFooter(_, ref) {
  return (
    <footer ref={ref} className="lp-footer">
      <div className="lp-footer__in">
        <div className="lp-footer__brand">
          <Logo />
          <p>Marketplace de creatori cu analiză AI și reclame generate doar cu acordul creatorului.</p>
        </div>
        {COLS.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <h2>{title}</h2>
            <ul>{links.map(([to, l]) => <li key={to}><Link to={to}>{l}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
      <p className="lp-footer__legal">© {new Date().getFullYear()} {APP_NAME}. Prototip hackathon — imaginile, creatorii și scorurile din această pagină sunt demonstrative și fictive.</p>
    </footer>
  );
});
