import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, SearchX } from 'lucide-react'
import { Button } from './Button'
import { cn } from '@/shared/components/cn'

/** Stări UI comune (DESIGN.md §8): empty, error, success. Afișate pe suprafețe albe pentru contrast. */
interface StateProps {
  title: string
  description?: ReactNode
  action?: ReactNode
  className?: string
}

function StateShell({ icon, title, description, action, className, role }: StateProps & { icon: ReactNode; role?: string }) {
  return (
    <div role={role} className={cn('surface-light flex flex-col items-center rounded-card border border-line-light bg-surface px-6 py-10 text-center text-onlight', className)}>
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary-light">{icon}</div>
      <h2 className="text-h3">{title}</h2>
      {description && <p className="mt-2 max-w-md text-[15px] text-onlight-muted">{description}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}

export function EmptyState(props: StateProps & { icon?: ReactNode }) {
  return <StateShell icon={props.icon ?? <SearchX className="h-6 w-6" aria-hidden />} {...props} />
}

export function ErrorState({ onRetry, ...props }: Partial<StateProps> & { onRetry?: () => void }) {
  return (
    <StateShell
      role="alert"
      icon={<AlertTriangle className="h-6 w-6 text-error" aria-hidden />}
      title={props.title ?? 'Nu am putut încărca datele'}
      description={props.description ?? 'A apărut o problemă de conexiune. Încearcă din nou în câteva momente.'}
      action={props.action ?? (onRetry && <Button onClick={onRetry}>Încearcă din nou</Button>)}
      className={props.className}
    />
  )
}

export function SuccessState(props: StateProps) {
  return <StateShell role="status" icon={<CheckCircle2 className="h-6 w-6 text-success" aria-hidden />} {...props} />
}
