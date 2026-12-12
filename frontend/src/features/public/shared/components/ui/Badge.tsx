import type { ReactNode } from 'react'
import { cn } from '@/shared/components/cn'

type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'error' | 'dark'

const tones: Record<Tone, string> = {
  neutral: 'bg-surface-soft text-onlight border border-line-light',
  accent: 'bg-primary-light text-onlight',
  success: 'bg-surface-soft text-success border border-line-light',
  warning: 'bg-surface-soft text-warning border border-line-light',
  error: 'bg-surface-soft text-error border border-line-light',
  dark: 'bg-canvas-soft text-ondark',
}

export function Badge({ tone = 'neutral', icon, children, className }: { tone?: Tone; icon?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-caption font-semibold', tones[tone], className)}>
      {icon}
      {children}
    </span>
  )
}
