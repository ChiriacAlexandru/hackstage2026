import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/shared/components/cn'

export function Pagination({ page, total, pageSize, onChange }: { page: number; total: number; pageSize: number; onChange: (p: number) => void }) {
  const pages = Math.ceil(total / pageSize)
  if (pages <= 1) return null
  const btn = 'flex h-11 min-w-11 items-center justify-center rounded-control px-3 font-semibold transition-colors'
  return (
    <nav aria-label="Paginare" className="flex items-center justify-center gap-1">
      <button className={cn(btn, 'text-ondark hover:bg-canvas-soft disabled:opacity-40')} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Pagina anterioară">
        <ChevronLeft className="h-5 w-5" aria-hidden />
      </button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          aria-current={p === page ? 'page' : undefined}
          className={cn(btn, p === page ? 'bg-primary text-onlight' : 'text-ondark hover:bg-canvas-soft')}
        >
          {p}
        </button>
      ))}
      <button className={cn(btn, 'text-ondark hover:bg-canvas-soft disabled:opacity-40')} disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Pagina următoare">
        <ChevronRight className="h-5 w-5" aria-hidden />
      </button>
    </nav>
  )
}
