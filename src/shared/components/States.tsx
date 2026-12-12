import type { ReactNode } from 'react';
import { AlertOctagon, CheckCircle2, Inbox, RotateCw } from 'lucide-react';
import { Button } from './Button';
import { cn } from './cn';

/** Stări obligatorii pentru fiecare pagină cu date (DESIGN §8): loading, empty, error, success. */
export function LoadingState({ rows = 3, label = 'Se încarcă datele' }: { rows?: number; label?: string }) {
  return (
    <div role="status" aria-live="polite" className="on-light rounded-card bg-surface p-6">
      <span className="sr-only">{label}…</span>
      <div className="skeleton mb-4 h-6 w-1/3" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="mb-3 flex items-center gap-3">
          <div className="skeleton size-10 rounded-pill!" />
          <div className="flex-1 space-y-2"><div className="skeleton h-4 w-3/4" /><div className="skeleton h-3 w-1/2" /></div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, description, action, icon }: { title: string; description?: ReactNode; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="on-light flex flex-col items-center rounded-card border border-border-light bg-surface px-6 py-12 text-center text-on-light">
      <span className="mb-4 inline-flex size-14 items-center justify-center rounded-pill bg-primary-light" aria-hidden>{icon ?? <Inbox size={26} strokeWidth={1.75} />}</span>
      <h2 className="text-h3 font-semibold">{title}</h2>
      {description && <p className="mt-2 max-w-md text-body text-muted-light">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ message = 'Nu am putut încărca datele.', onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="on-light flex flex-col items-center rounded-card border border-error bg-surface px-6 py-12 text-center text-on-light">
      <span className="mb-4 inline-flex size-14 items-center justify-center rounded-pill bg-error-light text-error" aria-hidden><AlertOctagon size={26} strokeWidth={1.75} /></span>
      <h2 className="text-h3 font-semibold">A apărut o eroare</h2>
      <p className="mt-2 max-w-md text-body text-muted-light">{message} Verifică conexiunea și încearcă din nou.</p>
      {onRetry && <Button className="mt-6" icon={<RotateCw size={18} aria-hidden />} onClick={onRetry}>Reîncearcă</Button>}
    </div>
  );
}

/** Mesaj inline (success / error / info) pentru feedback după acțiuni. */
export function Notice({ tone = 'success', children, className }: { tone?: 'success' | 'error' | 'warning' | 'info'; children: ReactNode; className?: string }) {
  const cls = {
    success: 'border-success bg-success-light text-success',
    error: 'border-error bg-error-light text-error',
    warning: 'border-warning bg-warning-light text-warning',
    info: 'border-border-light bg-surface-secondary text-on-light',
  }[tone];
  const Icon = tone === 'success' ? CheckCircle2 : AlertOctagon;
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('flex items-start gap-2 rounded-control border px-4 py-3 text-body font-medium', cls, className)}>
      <Icon size={20} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}
