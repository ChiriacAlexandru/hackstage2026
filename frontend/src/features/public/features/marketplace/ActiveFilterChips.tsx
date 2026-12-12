import { X } from 'lucide-react'
import type { CreatorFilters } from '../../shared/types'
import { CATEGORY_LABELS, FOLLOWER_BUCKETS, PLATFORM_LABELS, PRODUCT_CATEGORY_LABELS } from '../../shared/lib/labels'

interface Chip { key: string; label: string; patch: Partial<CreatorFilters> }

export function buildChips(f: CreatorFilters): Chip[] {
  const chips: Chip[] = []
  f.categories.forEach((c) => chips.push({ key: `c-${c}`, label: CATEGORY_LABELS[c], patch: { categories: f.categories.filter((x) => x !== c) } }))
  f.platforms.forEach((p) => chips.push({ key: `p-${p}`, label: PLATFORM_LABELS[p], patch: { platforms: f.platforms.filter((x) => x !== p) } }))
  if (f.followersMin !== undefined || f.followersMax !== undefined) {
    const b = FOLLOWER_BUCKETS.find((x) => x.min === f.followersMin && x.max === f.followersMax)
    chips.push({ key: 'f', label: b?.label ?? 'Audiență', patch: { followersMin: undefined, followersMax: undefined } })
  }
  if (f.engagementMin) chips.push({ key: 'e', label: `Engagement > ${f.engagementMin}%`, patch: { engagementMin: undefined } })
  if (f.priceMax) chips.push({ key: 'pm', label: `Până la ${f.priceMax.toLocaleString('ro-RO')} RON`, patch: { priceMax: undefined } })
  if (f.productCategory) chips.push({ key: 'pc', label: `Produs: ${PRODUCT_CATEGORY_LABELS[f.productCategory]}`, patch: { productCategory: undefined } })
  if (f.collaboration) chips.push({ key: 'co', label: 'Acceptă reclame AI', patch: { collaboration: undefined } })
  if (f.audienceGender) chips.push({ key: 'g', label: f.audienceGender === 'female' ? 'Public feminin' : 'Public masculin', patch: { audienceGender: undefined } })
  if (f.audienceAge) chips.push({ key: 'a', label: `Public ${f.audienceAge} ani`, patch: { audienceAge: undefined } })
  if (f.country) chips.push({ key: 'ct', label: f.country, patch: { country: undefined } })
  if (f.language) chips.push({ key: 'l', label: f.language, patch: { language: undefined } })
  if (f.verifiedOnly) chips.push({ key: 'v', label: 'Verificați', patch: { verifiedOnly: false } })
  return chips
}

export function ActiveFilterChips({ filters, update, reset }: { filters: CreatorFilters; update: (p: Partial<CreatorFilters>) => void; reset: () => void }) {
  const chips = buildChips(filters)
  if (!chips.length) return null
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Filtre active">
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          onClick={() => update(c.patch)}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-primary-light pl-3 pr-2 text-caption font-semibold text-onlight hover:bg-primary"
          aria-label={`Elimină filtrul ${c.label}`}
        >
          {c.label}
          <X className="h-4 w-4" aria-hidden />
        </button>
      ))}
      <button type="button" onClick={reset} className="min-h-9 px-2 text-caption font-semibold text-ondark underline underline-offset-4 hover:text-primary">
        Șterge toate
      </button>
    </div>
  )
}
