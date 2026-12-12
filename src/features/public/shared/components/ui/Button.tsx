import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { cn } from '@/shared/components/cn'

/**
 * Variante după fundal (DESIGN.md §5):
 * - pe fundal închis: `light` (alb) sau `accent` (Dusty Rose), text Dark Plum; `outlineDark`, `ghostDark`
 * - pe card alb: `dark` (Dark Plum, text alb); `outlineLight`, `ghostLight`
 */
export type ButtonVariant = 'light' | 'accent' | 'dark' | 'outlineDark' | 'outlineLight' | 'ghostDark' | 'ghostLight'
export type ButtonSize = 'md' | 'lg' | 'icon'

const variants: Record<ButtonVariant, string> = {
  light: 'bg-surface text-onlight hover:bg-primary-light',
  accent: 'bg-primary text-onlight hover:bg-primary-hover',
  dark: 'surface-light bg-canvas text-ondark hover:bg-canvas-soft',
  outlineDark: 'border border-ondark-muted text-ondark hover:bg-canvas-soft',
  outlineLight: 'surface-light border border-line-strong text-onlight hover:bg-surface-soft',
  ghostDark: 'text-ondark hover:bg-canvas-soft',
  ghostLight: 'surface-light text-onlight hover:bg-surface-soft',
}

const sizes: Record<ButtonSize, string> = {
  md: 'min-h-11 px-5 text-[15px]',
  lg: 'min-h-12 px-6 text-base',
  icon: 'h-11 w-11 justify-center',
}

export function buttonClasses(variant: ButtonVariant = 'dark', size: ButtonSize = 'md', full = false) {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-control font-semibold transition-colors',
    'disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
    variants[variant],
    sizes[size],
    full && 'w-full',
  )
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  fullWidth?: boolean
  leftIcon?: ReactNode
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, loading, fullWidth, leftIcon, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonClasses(variant, size, fullWidth), className)}
      {...rest}
    >
      {loading ? <Loader2 className="h-5 w-5 animate-spin" strokeWidth={2} aria-hidden /> : leftIcon}
      {children}
    </button>
  )
})

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
}

export function ButtonLink({ variant, size, fullWidth, className, ...rest }: ButtonLinkProps) {
  return <Link className={cn(buttonClasses(variant, size, fullWidth), className)} {...rest} />
}
