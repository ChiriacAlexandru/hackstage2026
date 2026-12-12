import { initials } from '../../lib/format';
import { cn } from '@/shared/components/cn';

/** Fotografie 3:4. Fără imagine autorizată => vizual editorial stratificat 3D cu inițiale (DESIGN.md §7). */
export function CreatorPhoto({
  name,
  src,
  className,
  size = 'card',
}: {
  name: string;
  src?: string;
  className?: string;
  size?: 'card' | 'avatar';
}) {
  if (src) {
    return (
      <img
        src={src}
        alt={`Fotografie ${name}`}
        loading="lazy"
        className={cn(
          'object-cover transition-transform duration-300 group-hover:scale-105',
          size === 'card' ? 'aspect-portrait w-full' : 'h-full w-full',
          className,
        )}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={`Fotografie indisponibilă pentru ${name}`}
      className={cn(
        'bg-stage-grid relative flex items-center justify-center overflow-hidden bg-canvas font-bold text-onlight',
        size === 'card' ? 'aspect-portrait w-full text-3xl' : 'h-full w-full text-xl',
        className,
      )}
    >
      {/* Halo radial Dusty Rose */}
      <span
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--primary) 28%, transparent), transparent 70%)',
        }}
        className="pointer-events-none absolute inset-0"
      />
      {/* Inel concentric decorativ */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute rounded-full border border-primary/25 transition-transform duration-500 group-hover:scale-110',
          size === 'card' ? 'h-36 w-36' : 'h-16 w-16',
        )}
      />
      {/* Medalion central cu inițiale */}
      <span
        aria-hidden="true"
        className={cn(
          'relative z-10 flex items-center justify-center rounded-full border border-primary/40 bg-primary-light text-onlight shadow-md transition-transform duration-300 group-hover:scale-105',
          size === 'card' ? 'h-24 w-24 text-3xl' : 'h-12 w-12 text-lg',
        )}
      >
        {initials(name)}
      </span>
    </div>
  );
}
