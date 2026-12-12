import type { ReactNode } from 'react';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { DemoTag } from './DemoTag';

export function PageHeader({ title, description, actions, demo = true }: { title: string; description?: ReactNode; actions?: ReactNode; demo?: boolean }) {
  useDocumentTitle(title);
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 max-w-2xl">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-h1 font-bold text-on-dark">{title}</h1>
          {demo && <DemoTag tone="dark" />}
        </div>
        {description && <p className="mt-2 text-body text-muted-dark">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
