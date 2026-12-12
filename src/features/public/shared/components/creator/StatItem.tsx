import type { ReactNode } from 'react'
import { cn } from '@/shared/components/cn'

/** Afișare statistică reutilizabilă (profil public, dashboard-uri). */
export function StatItem({ label, value, hint, icon, tone = 'light', className }: { label: string; value: ReactNode; hint?: string; icon?: ReactNode; tone?: 'light' | 'dark'; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <dt className={cn('flex items-center gap-1.5 text-caption font-medium', tone === 'light' ? 'text-onlight-muted' : 'text-ondark-muted')}>
        {icon}
        {label}
      </dt>
      <dd className={cn('text-xl font-bold', tone === 'light' ? 'text-onlight' : 'text-ondark')}>{value}</dd>
      {hint && <dd className={cn('text-caption', tone === 'light' ? 'text-onlight-muted' : 'text-ondark-muted')}>{hint}</dd>}
    </div>
  )
}

/** Bară orizontală de distribuție (audiență pe vârste, orașe etc.), cu valori text. */
export function DistributionBars({ items, label }: { items: { label: string; value: number }[]; label: string }) {
  return (
    <figure>
      <figcaption className="mb-3 text-sm font-semibold text-onlight">{label}</figcaption>
      <ul className="space-y-2.5">
        {items.map((i) => (
          <li key={i.label} className="grid grid-cols-[88px_1fr_44px] items-center gap-3 text-caption text-onlight">
            <span className="truncate">{i.label}</span>
            <span className="h-2.5 rounded-full bg-surface-soft" aria-hidden>
              <span className="block h-2.5 rounded-full bg-primary" style={{ width: `${Math.min(100, i.value)}%` }} />
            </span>
            <span className="text-right font-semibold">{i.value}%</span>
          </li>
        ))}
      </ul>
    </figure>
  )
}
