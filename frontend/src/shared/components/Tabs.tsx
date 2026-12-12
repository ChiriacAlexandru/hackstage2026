import { useRef, type KeyboardEvent } from 'react';
import { cn } from './cn';

/** Taburi accesibile cu navigare din săgeți. Variantă pentru fundal închis. */
export function Tabs<T extends string>({ tabs, value, onChange, label, tone = 'dark' }: { tabs: Array<{ id: T; label: string; count?: number }>; value: T; onChange: (v: T) => void; label: string; tone?: 'dark' | 'light' }) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    const n = (i + d + tabs.length) % tabs.length;
    refs.current[n]?.focus(); onChange(tabs[n].id);
  };
  return (
    <div role="tablist" aria-label={label} className="mb-6 flex gap-1 overflow-x-auto border-b border-border-dark">
      {tabs.map((t, i) => {
        const on = t.id === value;
        return (
          <button
            key={t.id}
            ref={(el) => { refs.current[i] = el; }}
            role="tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn('-mb-px inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-3 text-body font-semibold transition-ui', tone === 'light' ? (on ? 'border-on-light text-on-light' : 'border-transparent text-muted-light hover:text-on-light') : (on ? 'border-primary text-on-dark' : 'border-transparent text-muted-dark hover:text-on-dark'))}
          >
            {t.label}
            {t.count !== undefined && <span className={cn('rounded-pill px-2 text-caption', on ? 'bg-primary text-on-light' : 'bg-background-secondary text-on-dark')}>{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
