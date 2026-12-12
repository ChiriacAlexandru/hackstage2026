import { useRef, type KeyboardEvent } from 'react'
import { cn } from '@/shared/components/cn'

interface TabsProps<T extends string> {
  label: string
  tabs: { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
  tone?: 'dark' | 'light'
}

/** Tabs accesibile (WAI-ARIA, săgeți stânga/dreapta). Panourile folosesc id `panel-{id}`. */
export function Tabs<T extends string>({ label, tabs, value, onChange, tone = 'dark' }: TabsProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  function onKey(e: KeyboardEvent, i: number) {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!dir) return
    e.preventDefault()
    const next = (i + dir + tabs.length) % tabs.length
    onChange(tabs[next]!.id)
    refs.current[next]?.focus()
  }
  return (
    <div role="tablist" aria-label={label} className={cn('inline-flex gap-1 rounded-control p-1', tone === 'dark' ? 'bg-canvas-soft' : 'surface-light bg-surface-soft')}>
      {tabs.map((t, i) => {
        const selected = t.id === value
        return (
          <button
            key={t.id}
            ref={(el) => { refs.current[i] = el }}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={selected}
            aria-controls={`panel-${t.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              'min-h-11 rounded-sm px-4 text-[15px] font-semibold transition-colors',
              selected
                ? 'bg-primary text-onlight'
                : tone === 'dark' ? 'text-ondark hover:bg-canvas' : 'text-onlight hover:bg-surface',
            )}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}
