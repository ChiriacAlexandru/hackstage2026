import type { ReactNode } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Clock, Info, Sparkles } from 'lucide-react';
import { cn } from './cn';

export type Status = 'success' | 'warning' | 'error' | 'pending' | 'neutral' | 'ai';
const map: Record<Status, { cls: string; Icon: typeof Info }> = {
  success: { cls: 'bg-success-light text-success border-success', Icon: CheckCircle2 },
  warning: { cls: 'bg-warning-light text-warning border-warning', Icon: AlertTriangle },
  error: { cls: 'bg-error-light text-error border-error', Icon: XCircle },
  pending: { cls: 'bg-surface-secondary text-on-light border-muted-light', Icon: Clock },
  neutral: { cls: 'bg-surface-secondary text-on-light border-border-light', Icon: Info },
  ai: { cls: 'bg-primary-light text-on-light border-primary', Icon: Sparkles },
};

/** Badge de stare: culoare + icon + text (nu doar culoare — DESIGN §2, §8). Pentru suprafețe albe. */
export function Badge({ status = 'neutral', children, icon = true, className }: { status?: Status; children: ReactNode; icon?: boolean; className?: string }) {
  const { cls, Icon } = map[status];
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-pill border px-2.5 py-0.5 text-caption font-semibold whitespace-nowrap', cls, className)}>
      {icon && <Icon size={14} strokeWidth={2} aria-hidden />}
      {children}
    </span>
  );
}

/** Etichetă obligatorie pentru reclamele generate cu AI (DESIGN §8). */
export function AiLabel() {
  return <Badge status="ai">Generat cu AI</Badge>;
}
