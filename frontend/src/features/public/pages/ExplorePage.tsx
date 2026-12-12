import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Baby, Briefcase, Dumbbell, Gamepad2, GraduationCap, Laptop, Music2, Palette, Plane, Shirt, Sparkle, UtensilsCrossed } from 'lucide-react'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { useAsync } from '../shared/hooks/useAsync'
import { DEFAULT_FILTERS, getMarketplaceStats, searchCreators } from '../api'
import type { Category, CreatorFilters } from '../shared/types'
import { CATEGORY_LABELS } from '../shared/lib/labels'
import { formatPercent } from '../shared/lib/format'
import { PageHeader } from '../shared/components/layout'
import { DemoBadge, EmptyState, ErrorState } from '../shared/components/ui'
import { CreatorCard, CreatorCardSkeleton, CreatorGrid } from '../shared/components/creator'
import { SemanticSearchBar } from '../features/marketplace'

const CATEGORY_ICONS: Record<Category, typeof Sparkle> = {
  beauty: Sparkle, fashion: Shirt, fitness: Dumbbell, food: UtensilsCrossed, travel: Plane, tech: Laptop,
  gaming: Gamepad2, parenting: Baby, finance: Briefcase, lifestyle: Palette, music: Music2, education: GraduationCap,
}

function toQuery(f: Partial<CreatorFilters>) {
  const p = new URLSearchParams()
  if (f.categories?.length) p.set('cat', f.categories.join(','))
  if (f.collaboration) p.set('collab', f.collaboration)
  if (f.followersMax) p.set('fmax', String(f.followersMax))
  if (f.followersMin) p.set('fmin', String(f.followersMin))
  if (f.sort) p.set('sort', f.sort)
  if (f.verifiedOnly) p.set('verified', '1')
  return `/explore/search?${p.toString()}`
}

function Shelf({ title, description, preset }: { title: string; description: string; preset: Partial<CreatorFilters> }) {
  const res = useAsync(() => searchCreators({ ...DEFAULT_FILTERS, ...preset }), [])
  const id = title.replace(/\W+/g, '-').toLowerCase()
  return (
    <section className="py-10" aria-labelledby={id}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id={id} className="text-h2">{title}</h2>
          <p className="mt-1 text-ondark-muted">{description}</p>
        </div>
        <Link to={toQuery(preset)} className="inline-flex min-h-11 items-center gap-1 font-semibold text-ondark hover:text-primary">
          Vezi toți <ArrowRight className="h-4 w-4" aria-hidden /><span className="sr-only">: {title}</span>
        </Link>
      </div>
      {res.status === 'loading' && <div aria-busy="true"><CreatorGrid>{Array.from({ length: 4 }, (_, i) => <li key={i}><CreatorCardSkeleton /></li>)}</CreatorGrid></div>}
      {res.status === 'error' && <ErrorState onRetry={res.retry} />}
      {res.status === 'success' && res.data.items.length === 0 && <EmptyState title="Niciun creator în această selecție" description="Încearcă altă categorie sau căutarea avansată." />}
      {res.status === 'success' && res.data.items.length > 0 && (
        <CreatorGrid label={title}>{res.data.items.slice(0, 4).map((r) => <li key={r.creator.id}><CreatorCard creator={r.creator} /></li>)}</CreatorGrid>
      )}
    </section>
  )
}

export default function ExplorePage() {
  useDocumentTitle('Marketplace creatori')
  const navigate = useNavigate()
  const stats = useAsync(getMarketplaceStats, [])

  return (
    <>
      <PageHeader eyebrow="Marketplace" title="Descoperă creatori potriviți pentru brandul tău" description="Caută în limbaj natural sau pornește de la o categorie. Fiecare profil include statistici, audiență și tarife.">
        <div className="mt-8 max-w-3xl">
          <SemanticSearchBar size="lg" showExamples onSearch={(q) => navigate(`/explore/search?q=${encodeURIComponent(q)}`)} />
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-4" aria-live="polite">
          {stats.status === 'loading' && <div className="skeleton-dark h-12 w-72" aria-label="Se încarcă statisticile" />}
          {stats.status === 'success' && (
            <>
              <dl className="flex flex-wrap gap-x-10 gap-y-4">
                <div><dt className="text-caption text-ondark-muted">Creatori</dt><dd className="text-2xl font-bold">{stats.data.creators}</dd></div>
                <div><dt className="text-caption text-ondark-muted">Categorii</dt><dd className="text-2xl font-bold">{stats.data.categories}</dd></div>
                <div><dt className="text-caption text-ondark-muted">Engagement mediu</dt><dd className="text-2xl font-bold">{formatPercent(stats.data.avgEngagement)}</dd></div>
              </dl>
              <DemoBadge />
            </>
          )}
        </div>
      </PageHeader>

      <div className="container-page pb-16">
        <section aria-labelledby="cat-title" className="py-6">
          <h2 id="cat-title" className="text-h2">Categorii</h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {(Object.keys(CATEGORY_LABELS) as Category[]).map((k) => {
              const Icon = CATEGORY_ICONS[k]
              return (
                <li key={k}>
                  <Link to={toQuery({ categories: [k] })} className="flex min-h-14 items-center gap-3 rounded-control border border-line-dark px-4 py-3 font-medium text-ondark transition-colors hover:border-primary hover:bg-canvas-soft">
                    <Icon className="h-5 w-5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden />
                    <span className="min-w-0 truncate">{CATEGORY_LABELS[k]}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>

        <Shelf title="Profiluri verificate" description="Identitate și statistici confirmate." preset={{ verifiedOnly: true, sort: 'followers' }} />
        <Shelf title="Disponibili pentru reclame AI" description="Au licență activă pentru imagine și voce, cu aprobare pe fiecare material." preset={{ collaboration: 'ai-license', sort: 'engagement' }} />
        <Shelf title="Micro-creatori cu engagement mare" description="Sub 100K urmăritori, comunități foarte implicate." preset={{ followersMax: 100_000, sort: 'engagement' }} />
      </div>
    </>
  )
}
