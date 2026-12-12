import { useEffect, useRef, useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { useAsync } from '../shared/hooks/useAsync'
import { searchCreators } from '../api'
import type { SortOption } from '../shared/types'
import { SORT_LABELS } from '../shared/lib/labels'
import { Button, DemoNotice, EmptyState, ErrorState, Modal, Select } from '../shared/components/ui'
import { CreatorCard, CreatorCardSkeleton } from '../shared/components/creator'
import { ActiveFilterChips, FiltersPanel, Pagination, SemanticSearchBar, useCreatorFilters } from '../features/marketplace'

export default function SearchPage() {
  const { filters, update, reset, activeCount } = useCreatorFilters()
  useDocumentTitle(filters.q ? `„${filters.q}”` : 'Căutare creatori')
  const [drawer, setDrawer] = useState(false)
  const key = JSON.stringify(filters)
  const res = useAsync(() => searchCreators(filters), [key])
  const resultsRef = useRef<HTMLHeadingElement>(null)
  const concepts = res.status === 'success' ? res.data.interpretedConcepts : []

  // Mută focusul pe rezultate la schimbarea paginii (navigare tastatură / screen reader)
  const prevPage = useRef(filters.page)
  useEffect(() => {
    if (prevPage.current !== filters.page && res.status === 'success') {
      resultsRef.current?.focus()
      prevPage.current = filters.page
    }
  }, [filters.page, res.status])

  const grid = 'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 lg:gap-6 [&>li]:min-w-0'

  return (
    <div className="container-page pb-16 pt-8 lg:pt-12">
      <h1 className="text-h1">Caută creatori</h1>
      <p className="mt-1 text-ondark-muted">Căutare semantică: descrie produsul, publicul și stilul dorit.</p>
      <div className="mt-6 max-w-3xl">
        <SemanticSearchBar defaultValue={filters.q} onSearch={(q) => update({ q })} />
      </div>
      {concepts.length > 0 && (
        <p className="mt-3 text-caption text-ondark-muted">
          Am înțeles: <span className="font-semibold text-ondark">{concepts.join(', ')}</span>
        </p>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[288px_1fr]">
        <aside className="hidden lg:block" aria-labelledby="filters-title">
          <div className="surface-light sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-card bg-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="filters-title" className="text-h3 text-onlight">Filtre</h2>
              {activeCount > 0 && <button onClick={reset} className="min-h-11 text-sm font-semibold text-onlight underline underline-offset-4">Resetează</button>}
            </div>
            <FiltersPanel filters={filters} update={update} />
          </div>
        </aside>

        <section aria-labelledby="results-title" className="min-w-0">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <h2 id="results-title" ref={resultsRef} tabIndex={-1} className="text-h3 focus:outline-none" aria-live="polite">
              {res.status === 'loading' ? 'Se caută…' : res.status === 'success' ? `${res.data.total} ${res.data.total === 1 ? 'creator găsit' : 'creatori găsiți'}` : 'Rezultate'}
            </h2>
            <div className="flex w-full items-end gap-3 sm:w-auto">
              <Button variant="outlineDark" className="lg:hidden" onClick={() => setDrawer(true)} leftIcon={<SlidersHorizontal className="h-5 w-5" aria-hidden />}>
                Filtre{activeCount > 0 && ` (${activeCount})`}
              </Button>
              <div className="surface-light min-w-0 flex-1 sm:w-56 sm:flex-none">
                <Select
                  label="Sortează după"
                  hideLabel
                  value={filters.sort}
                  onChange={(e) => update({ sort: e.target.value as SortOption })}
                  options={Object.entries(SORT_LABELS).map(([value, label]) => ({ value, label: `Sortare: ${label}` }))}
                />
              </div>
            </div>
          </div>

          <div className="mb-5"><ActiveFilterChips filters={filters} update={update} reset={reset} /></div>

          {filters.q && <div className="mb-5"><DemoNotice>Căutarea semantică rulează aici în mod demo, pe un set fictiv de profiluri. În producție folosește analiza AI din backend.</DemoNotice></div>}

          {res.status === 'loading' && <ul className={grid} aria-busy="true">{Array.from({ length: 6 }, (_, i) => <li key={i}><CreatorCardSkeleton /></li>)}</ul>}
          {res.status === 'error' && <ErrorState onRetry={res.retry} />}
          {res.status === 'success' && res.data.items.length === 0 && (
            <EmptyState
              title="Niciun creator nu se potrivește"
              description="Încearcă o descriere mai generală sau elimină câteva filtre."
              action={<><Button onClick={reset}>Resetează filtrele</Button>{filters.q && <Button variant="outlineLight" onClick={() => update({ q: '' })}>Șterge căutarea</Button>}</>}
            />
          )}
          {res.status === 'success' && res.data.items.length > 0 && (
            <>
              <ul className={grid} aria-label="Rezultate căutare">
                {res.data.items.map((r) => (
                  <li key={r.creator.id}>
                    <CreatorCard creator={r.creator} searchQuery={filters.q} compatibility={r.compatibility} showScore={!!filters.q} matchedConcepts={r.matchedConcepts} />
                  </li>
                ))}
              </ul>
              <div className="mt-10">
                <Pagination page={res.data.page} total={res.data.total} pageSize={res.data.pageSize} onChange={(page) => update({ page })} />
              </div>
            </>
          )}
        </section>
      </div>

      <Modal
        open={drawer}
        onClose={() => setDrawer(false)}
        title="Filtre"
        footer={<>
          <Button variant="outlineLight" onClick={reset}>Resetează</Button>
          <Button onClick={() => setDrawer(false)}>{res.status === 'success' ? `Arată ${res.data.total} rezultate` : 'Aplică'}</Button>
        </>}
      >
        <FiltersPanel filters={filters} update={update} />
      </Modal>
    </div>
  )
}
