import { cn } from './cn';

/** Avatar cu inițiale (în prototip nu folosim fotografii neautorizate — DESIGN §7). */
export function Avatar({ name, src, size = 40, className }: { name: string; src?: string; size?: number; className?: string }) {
  const initials = name.split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  return src ? (
    <img src={src} alt={name} width={size} height={size} className={cn('rounded-pill object-cover', className)} />
  ) : (
    <span
      role="img"
      aria-label={name}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      className={cn('inline-flex shrink-0 items-center justify-center rounded-pill bg-primary-light font-semibold text-on-light', className)}
    >
      {initials}
    </span>
  );
}
