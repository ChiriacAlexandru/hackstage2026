import { useEffect, useId, useState, type FormEvent } from 'react'
import { Search, Sparkles } from 'lucide-react'
import { Button } from '../../shared/components/ui'
import { cn } from '@/shared/components/cn'

export const SEARCH_EXAMPLES = [
  'creatoare de skincare pentru ten sensibil, public feminin 25-34',
  'alergare și nutriție sportivă pentru o marcă de adidași',
  'review-uri de telefoane pentru tineri',
  'rețete sănătoase pentru familii',
]

interface Props {
  defaultValue?: string
  onSearch: (q: string) => void
  size?: 'lg' | 'md'
  showExamples?: boolean
  autoFocus?: boolean
}

/** Căutare semantică: descrierea liberă a produsului/publicului, nu doar cuvinte cheie. */
export function SemanticSearchBar({ defaultValue = '', onSearch, size = 'md', showExamples = false, autoFocus }: Props) {
  const [value, setValue] = useState(defaultValue)
  const id = useId()
  useEffect(() => setValue(defaultValue), [defaultValue])
  function submit(e: FormEvent) {
    e.preventDefault()
    onSearch(value)
  }
  return (
    <div>
      <form role="search" onSubmit={submit} className={cn('surface-light flex flex-col gap-2 rounded-card bg-surface p-2 sm:flex-row sm:items-center', size === 'lg' && 'sm:p-2.5')}>
        <label htmlFor={id} className="sr-only">Descrie produsul sau creatorul căutat</label>
        <div className="flex flex-1 items-center gap-2 pl-3">
          <Sparkles className="h-5 w-5 shrink-0 text-onlight" aria-hidden />
          <input
            id={id}
            type="search"
            value={value}
            autoFocus={autoFocus}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Descrie produsul și publicul: „cremă SPF pentru femei 25-34”"
            className={cn('min-h-11 w-full min-w-0 bg-transparent text-onlight placeholder:text-onlight-muted focus:outline-none', size === 'lg' ? 'text-[16px]' : 'text-[15px]')}
          />
        </div>
        <Button type="submit" variant="dark" size={size === 'lg' ? 'lg' : 'md'} leftIcon={<Search className="h-5 w-5" aria-hidden />}>
          Caută
        </Button>
      </form>
      {showExamples && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-caption text-ondark-muted">Exemple:</span>
          {SEARCH_EXAMPLES.slice(0, 3).map((ex) => (
            <button key={ex} type="button" onClick={() => onSearch(ex)} className="min-h-9 rounded-full border border-line-dark px-3 text-caption text-ondark hover:border-primary hover:text-primary">
              {ex}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
