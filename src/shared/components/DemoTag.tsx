import type { ReactNode } from 'react';
import { FlaskConical } from 'lucide-react';
import { cn } from './cn';
import { USE_MOCK } from '@/config/app';

/** Marcaj pentru date demo (DESIGN §7, §9). Se afișează doar când rulăm pe date mock. */
export function DemoTag({ className, tone = 'light', label = 'Date demo' }: { className?: string; tone?: 'light' | 'dark'; label?: string }) {
  if (!USE_MOCK) return null;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-pill border border-dashed px-2 py-0.5 text-caption font-semibold',
        tone === 'light' ? 'border-muted-light text-muted-light' : 'border-muted-dark text-muted-dark',
        className,
      )}
      title="Date demonstrative, nu provin din API"
    >
      <FlaskConical size={14} strokeWidth={2} aria-hidden /> {label}
    </span>
  );
}

/** Variantă pill solidă folosită în modul public (DESIGN §7, §9). */
export function DemoBadge({ className, label = 'Date demo' }: { className?: string; label?: string }) {
  if (!USE_MOCK) return null;
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full bg-primary-light px-2.5 py-1 text-caption font-semibold text-on-light', className)}>
      <FlaskConical className="h-3.5 w-3.5" aria-hidden />
      {label}
    </span>
  );
}

export function DemoNotice({ children }: { children: ReactNode }) {
  if (!USE_MOCK) return null;
  return (
    <p className="surface-light flex items-start gap-2 rounded-control bg-primary-light px-4 py-3 text-caption text-on-light">
      <FlaskConical className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
