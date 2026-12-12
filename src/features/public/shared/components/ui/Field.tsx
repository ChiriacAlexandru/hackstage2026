import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { AlertCircle, ChevronDown } from 'lucide-react'
import { cn } from '@/shared/components/cn'

/** Inputurile au fundal alb, label permanent și eroare sub câmp. Bordura folosește
 *  muted-on-light (4.95:1) ca să respecte 3:1 pentru componente (WCAG 1.4.11). */
const controlBase =
  'surface-light w-full min-h-11 rounded-control border bg-surface px-4 text-[15px] text-onlight placeholder:text-onlight-muted transition-colors disabled:bg-surface-soft disabled:cursor-not-allowed'

interface FieldShellProps {
  id: string
  label: string
  hint?: string
  error?: string
  required?: boolean
  children: ReactNode
  hideLabel?: boolean
}

export function FieldShell({ id, label, hint, error, required, children, hideLabel }: FieldShellProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={cn('text-sm font-semibold text-onlight', hideLabel && 'sr-only')}>
        {label}
        {required && <span aria-hidden> *</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="text-caption text-onlight-muted">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="flex items-start gap-1.5 text-caption font-medium text-error" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  )
}

function describedBy(id: string, hint?: string, error?: string) {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
  error?: string
  hideLabel?: boolean
  rightSlot?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, id, required, hideLabel, rightSlot, className, ...rest },
  ref,
) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error} required={required} hideLabel={hideLabel}>
      <div className="relative">
        <input
          ref={ref}
          id={fieldId}
          required={required}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy(fieldId, hint, error)}
          className={cn(controlBase, error ? 'border-error' : 'border-line-strong', !!rightSlot && 'pr-12', className)}
          {...rest}
        />
        {rightSlot && <div className="absolute inset-y-0 right-0 flex items-center">{rightSlot}</div>}
      </div>
    </FieldShell>
  )
})

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  hint?: string
  error?: string
  hideLabel?: boolean
  options: { value: string; label: string }[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, id, required, hideLabel, options, placeholder, className, ...rest },
  ref,
) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error} required={required} hideLabel={hideLabel}>
      <div className="relative">
        <select
          ref={ref}
          id={fieldId}
          required={required}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy(fieldId, hint, error)}
          className={cn(controlBase, 'appearance-none pr-10', error ? 'border-error' : 'border-line-strong', className)}
          {...rest}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-onlight-muted" aria-hidden />
      </div>
    </FieldShell>
  )
})

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  hint?: string
  error?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, id, required, className, ...rest },
  ref,
) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error} required={required}>
      <textarea
        ref={ref}
        id={fieldId}
        required={required}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
        className={cn(controlBase, 'min-h-28 py-3', error ? 'border-error' : 'border-line-strong', className)}
        {...rest}
      />
    </FieldShell>
  )
})

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode
  error?: string
  description?: string
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, error, description, id, className, ...rest },
  ref,
) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <div className={cn('surface-light', className)}>
      <div className="flex min-h-11 items-start gap-3 py-1">
        <input
          ref={ref}
          id={fieldId}
          type="checkbox"
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${fieldId}-error` : description ? `${fieldId}-desc` : undefined}
          className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded-sm border-line-strong accent-[var(--text-on-light)]"
          {...rest}
        />
        <div>
          <label htmlFor={fieldId} className="cursor-pointer text-[15px] text-onlight">{label}</label>
          {description && <p id={`${fieldId}-desc`} className="text-caption text-onlight-muted">{description}</p>}
        </div>
      </div>
      {error && (
        <p id={`${fieldId}-error`} role="alert" className="ml-8 flex items-start gap-1.5 text-caption font-medium text-error">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  )
})
