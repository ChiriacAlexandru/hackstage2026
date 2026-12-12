import type { HTMLAttributes } from 'react'
import { cn } from '@/shared/components/cn'

/** Card alb (DESIGN.md: carduri și formulare albe, radius 16px, borduri discrete). */
export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('surface-light rounded-card border border-line-light bg-surface p-4 text-onlight sm:p-6', className)} {...rest} />
}
