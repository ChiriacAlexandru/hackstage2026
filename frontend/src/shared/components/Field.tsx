import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Check } from 'lucide-react';
import { cn } from './cn';

const control =
  'w-full min-h-11 rounded-control border border-muted-light bg-surface px-3 text-base text-on-light placeholder:text-muted-light transition-ui ' +
  'hover:border-on-light disabled:bg-surface-secondary disabled:cursor-not-allowed aria-[invalid=true]:border-error';

interface FieldBase { label: string; hint?: ReactNode; error?: string; required?: boolean; className?: string }

function FieldShell({ id, label, hint, error, required, className, children }: FieldBase & { id: string; children: ReactNode }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-caption font-semibold text-on-light">
        {label}
        {required && <span className="text-error"> *<span className="sr-only"> obligatoriu</span></span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="text-caption text-muted-light">{hint}</p>}
      {error && <p id={`${id}-err`} role="alert" className="text-caption font-medium text-error">{error}</p>}
    </div>
  );
}

const describedBy = (id: string, hint?: ReactNode, error?: string) =>
  [error ? `${id}-err` : hint ? `${id}-hint` : ''].filter(Boolean).join(' ') || undefined;

export function TextField({ label, hint, error, required, className, ...rest }: FieldBase & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <FieldShell {...{ id, label, hint, error, required, className }}>
      <input id={id} required={required} aria-invalid={!!error} aria-describedby={describedBy(id, hint, error)} className={control} {...rest} />
    </FieldShell>
  );
}

export function TextArea({ label, hint, error, required, className, ...rest }: FieldBase & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <FieldShell {...{ id, label, hint, error, required, className }}>
      <textarea id={id} required={required} aria-invalid={!!error} aria-describedby={describedBy(id, hint, error)} className={cn(control, 'py-2.5 min-h-24')} {...rest} />
    </FieldShell>
  );
}

export function SelectField({ label, hint, error, required, className, options, ...rest }: FieldBase & SelectHTMLAttributes<HTMLSelectElement> & { options: Array<{ value: string; label: string }> }) {
  const id = useId();
  return (
    <FieldShell {...{ id, label, hint, error, required, className }}>
      <select id={id} required={required} aria-invalid={!!error} aria-describedby={describedBy(id, hint, error)} className={cn(control, 'pr-8')} {...rest}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </FieldShell>
  );
}

/** Checkbox cu țintă de 44px. */
export function Checkbox({ label, description, className, ...rest }: { label: ReactNode; description?: ReactNode; className?: string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const id = useId();
  return (
    <div className={cn('flex items-start gap-3', className)}>
      <span className="relative mt-0.5 inline-flex size-6 shrink-0 items-center justify-center">
        <input id={id} type="checkbox" className="peer absolute -inset-2.5 cursor-pointer opacity-0" aria-describedby={description ? `${id}-d` : undefined} {...rest} />
        <span aria-hidden className="pointer-events-none inline-flex size-6 items-center justify-center rounded-md border-2 border-muted-light bg-surface text-surface transition-ui peer-checked:border-on-light peer-checked:bg-on-light peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-on-light">
          <Check size={16} strokeWidth={3} />
        </span>
      </span>
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-body font-medium text-on-light">{label}</span>
        {description && <span id={`${id}-d`} className="block text-caption text-muted-light">{description}</span>}
      </label>
    </div>
  );
}

/** Comutator on/off accesibil (role="switch"). */
export function Switch({ checked, onChange, label, description, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: ReactNode; disabled?: boolean }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <div className="min-w-0">
        <span id={`${id}-l`} className="block text-body font-medium text-on-light">{label}</span>
        {description && <span id={`${id}-d`} className="block text-caption text-muted-light">{description}</span>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-l`}
        aria-describedby={description ? `${id}-d` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-11 w-16 shrink-0 items-center rounded-pill transition-ui disabled:opacity-50',
          'before:absolute before:inset-x-1 before:inset-y-2 before:rounded-pill before:border-2 before:transition-ui',
          checked ? 'before:border-on-light before:bg-on-light' : 'before:border-muted-light before:bg-surface',
        )}
      >
        <span className={cn('relative z-10 ml-2.5 size-5 rounded-pill transition-ui', checked ? 'translate-x-5 bg-primary' : 'bg-muted-light')} />
        <span className="sr-only">{checked ? 'Activat' : 'Dezactivat'}</span>
      </button>
    </div>
  );
}

/** Grup de chipuri selectabile (multi-select). */
export function ChipGroup({ legend, options, value, onChange, className }: { legend: string; options: string[]; value: string[]; onChange: (v: string[]) => void; className?: string }) {
  return (
    <fieldset className={className}>
      <legend className="mb-2 text-caption font-semibold text-on-light">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o);
          return (
            <button
              key={o}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
              className={cn(
                'inline-flex min-h-11 items-center gap-1.5 rounded-pill border px-4 text-caption font-semibold transition-ui',
                on ? 'border-on-light bg-on-light text-on-dark' : 'border-muted-light bg-surface text-on-light hover:bg-surface-secondary',
              )}
            >
              {on && <Check size={14} strokeWidth={2.5} aria-hidden />}
              {o}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
