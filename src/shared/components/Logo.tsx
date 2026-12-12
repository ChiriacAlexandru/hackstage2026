import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { APP_NAME } from '@/config/app';
import { cn } from './cn';

/** Logo unic al aplicației: numele vine din configurare (VITE_APP_NAME), nu e hardcodat. */
export function Logo({
  tone = 'dark',
  to = '/',
  compact = false,
  className,
}: {
  tone?: 'dark' | 'light';
  to?: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-sm text-lg font-bold transition-ui hover:opacity-90',
        tone === 'dark' ? 'text-on-dark' : 'text-on-light',
        className,
      )}
      aria-label={`${APP_NAME} — pagina principală`}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-primary text-on-light">
        <Sparkles className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden />
      </span>
      {!compact && <span className="truncate">{APP_NAME}</span>}
    </Link>
  );
}
