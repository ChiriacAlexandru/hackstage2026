import { forwardRef, useState, type InputHTMLAttributes } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Input } from '../../shared/components/ui'
import { passwordStrength } from './validation'
import { cn } from '@/shared/components/cn'

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  error?: string
  hint?: string
  showStrength?: boolean
}

export const PasswordInput = forwardRef<HTMLInputElement, Props>(function PasswordInput({ showStrength, value, ...props }, ref) {
  const [visible, setVisible] = useState(false)
  const strength = passwordStrength(String(value ?? ''))
  return (
    <div>
      <Input
        ref={ref}
        type={visible ? 'text' : 'password'}
        value={value}
        {...props}
        rightSlot={
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-control text-onlight hover:bg-surface-soft"
            aria-label={visible ? 'Ascunde parola' : 'Arată parola'}
            aria-pressed={visible}
          >
            {visible ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
          </button>
        }
      />
      {showStrength && String(value ?? '').length > 0 && (
        <div className="mt-2" aria-live="polite">
          <div className="flex gap-1" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className={cn('h-1.5 flex-1 rounded-full', i < strength.score ? 'bg-canvas' : 'bg-line-light')} />
            ))}
          </div>
          <p className="mt-1 text-caption text-onlight-muted">Putere parolă: <span className="font-semibold text-onlight">{strength.label}</span></p>
        </div>
      )}
    </div>
  )
})
