import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children?: ReactNode
  footer?: ReactNode
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

/** Modal accesibil: suprafață albă, radius 16px, focus trap, Escape, revenire focus. */
export function Modal({ open, onClose, title, description, children, footer }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const node = ref.current
    const first = node?.querySelectorAll<HTMLElement>(FOCUSABLE)[0]
    ;(first ?? node)?.focus()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return }
      if (e.key !== 'Tab' || !node) return
      const items = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (!items.length) return
      const firstEl = items[0]!
      const lastEl = items[items.length - 1]!
      if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus() }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      previouslyFocused?.focus()
    }
  }, [open, onClose])

  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-canvas opacity-80" onClick={onClose} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className="surface-light relative w-full max-w-lg rounded-t-card bg-surface text-onlight sm:rounded-card"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line-light p-5 sm:p-6">
          <div>
            <h2 id={titleId} className="text-h3">{title}</h2>
            {description && <p id={descId} className="mt-1 text-[15px] text-onlight-muted">{description}</p>}
          </div>
          <button onClick={onClose} className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-control hover:bg-surface-soft" aria-label="Închide">
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        {children && <div className="max-h-[60vh] overflow-y-auto p-5 sm:p-6">{children}</div>}
        {footer && <div className="flex flex-col-reverse gap-3 border-t border-line-light p-5 sm:flex-row sm:justify-end sm:p-6">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
