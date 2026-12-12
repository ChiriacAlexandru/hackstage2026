import type { ReactNode } from 'react';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useDashSection } from '@/shared/layout/dashContext';

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode; }) {
  useDocumentTitle(title);
  const section = useDashSection();
  return (
    <header className="dash-pagehead mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 max-w-2xl">
        {section && <p className="dash-eyebrow" aria-hidden>{String(section.index + 1).padStart(2, '0')} / {section.label}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="dash-title text-h1 font-bold text-on-dark" aria-label={title}>
            {title.split(/(\s+)/).map((w, wi) => /^\s+$/.test(w) ? ' ' : (
              <span key={wi} className="dash-word" aria-hidden>{[...w].map((ch, ci) => <span key={ci} className="dash-ch" style={{ ['--c' as string]: wi * 2 + ci }}>{ch}</span>)}</span>
            ))}
          </h1>
        </div>
        {description && <p className="mt-2 text-body text-muted-dark">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
