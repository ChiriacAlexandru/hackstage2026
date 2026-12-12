import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('dash-card on-light rounded-card border border-border-light bg-surface text-on-light p-4 sm:p-6', className)} {...rest} />;
}

export function CardHeader({ title, description, action, as: H = 'h2' }: { title: ReactNode; description?: ReactNode; action?: ReactNode; as?: 'h2' | 'h3' }) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <H className={cn('font-semibold text-on-light', H === 'h2' ? 'text-h3' : 'text-body')}>{title}</H>
        {description && <p className="mt-1 text-caption text-muted-light">{description}</p>}
      </div>
      {action}
    </div>
  );
}
