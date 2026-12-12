import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from './cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
/** `tone` = fundalul pe care stă butonul (DESIGN §5): pe închis primary = Dusty Rose; pe alb primary = Dark Plum. */
type Tone = 'light' | 'dark';

const styles: Record<Tone, Record<Variant, string>> = {
  light: {
    primary: 'dash-btn bg-on-light text-on-dark hover:bg-background-secondary',
    secondary: 'border border-muted-light text-on-light bg-surface hover:bg-surface-secondary',
    ghost: 'text-on-light hover:bg-surface-secondary',
    danger: 'border border-error text-error bg-surface hover:bg-error-light',
  },
  dark: {
    primary: 'dash-btn-pink bg-primary text-on-light hover:bg-primary-hover',
    secondary: 'border border-muted-dark text-on-dark hover:bg-background-secondary',
    ghost: 'text-on-dark hover:bg-background-secondary',
    danger: 'border border-on-dark text-on-dark hover:bg-background-secondary',
  },
};

export const buttonClass = (variant: Variant = 'primary', tone: Tone = 'light', size: 'md' | 'sm' = 'md', fullWidth?: boolean) =>
  cn(
    'inline-flex items-center justify-center gap-2 rounded-control font-semibold transition-ui whitespace-nowrap',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    size === 'md' ? 'min-h-11 px-4 text-body' : 'min-h-11 px-3 text-caption',
    fullWidth && 'w-full',
    styles[tone][variant],
  );

/** Link stilizat ca buton (evită <button> în <a>). */
export function LinkButton({ to, variant, tone, size, icon, children, className, onClick }: { to: string; variant?: Variant; tone?: Tone; size?: 'md' | 'sm'; icon?: ReactNode; children: ReactNode; className?: string; onClick?: () => void }) {
  return <Link to={to} onClick={onClick} className={cn(buttonClass(variant, tone, size), className)}>{icon}{children}</Link>;
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  tone?: Tone;
  size?: 'md' | 'sm';
  loading?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', tone = 'light', size = 'md', loading, icon, fullWidth, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonClass(variant, tone, size, fullWidth), className)}
      {...rest}
    >
      {loading ? <Loader2 size={18} strokeWidth={2} className="animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
});
