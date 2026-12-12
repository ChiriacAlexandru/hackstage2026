import type { Category, CreatorFilters, Platform, ProductCategory } from '../../shared/types'
import { CATEGORY_LABELS, FOLLOWER_BUCKETS, PLATFORM_LABELS, PRODUCT_CATEGORY_LABELS } from '../../shared/lib/labels'
import { Checkbox, Select } from '../../shared/components/ui'
import { PlatformIcon } from '../../shared/components/creator'

interface Props {
  filters: CreatorFilters
  update: (patch: Partial<CreatorFilters>) => void
}

function toggle<T>(arr: T[], v: T) {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b border-line-light py-5 first:pt-0 last:border-b-0">
      <legend className="mb-2 text-sm font-semibold text-onlight">{title}</legend>
      {children}
    </fieldset>
  )
}

/** Filtre avansate. Se folosește în sidebar (desktop) și în drawer (mobil). */
export function FiltersPanel({ filters, update }: Props) {
  const bucketValue = FOLLOWER_BUCKETS.findIndex((b) => b.min === filters.followersMin && b.max === filters.followersMax)
  return (
    <div className="text-onlight">
      <Group title="Produsul tău">
        <Select
          label="Categoria produsului"
          hint="Ascundem creatorii care au blocat această categorie."
          placeholder="Oricare"
          value={filters.productCategory ?? ''}
          onChange={(e) => update({ productCategory: (e.target.value || undefined) as ProductCategory | undefined })}
          options={Object.entries(PRODUCT_CATEGORY_LABELS).map(([value, label]) => ({ value, label }))}
        />
        <div className="mt-3">
          <Checkbox
            label="Doar creatori care acceptă reclame AI"
            description="Licențiere imagine și voce, cu aprobarea lor."
            checked={filters.collaboration === 'ai-license'}
            onChange={(e) => update({ collaboration: e.target.checked ? 'ai-license' : undefined })}
          />
        </div>
      </Group>

      <Group title="Categorie conținut">
        <div className="grid grid-cols-1 gap-x-2 sm:grid-cols-2 lg:grid-cols-1">
          {(Object.keys(CATEGORY_LABELS) as Category[]).map((k) => (
            <Checkbox key={k} label={CATEGORY_LABELS[k]} checked={filters.categories.includes(k)} onChange={() => update({ categories: toggle(filters.categories, k) })} />
          ))}
        </div>
      </Group>

      <Group title="Platformă">
        <div className="grid grid-cols-1 gap-x-2 sm:grid-cols-2 lg:grid-cols-1">
          {(Object.keys(PLATFORM_LABELS) as Platform[]).map((p) => (
            <Checkbox
              key={p}
              label={<span className="inline-flex items-center gap-2"><PlatformIcon platform={p} className="h-4 w-4" />{PLATFORM_LABELS[p]}</span>}
              checked={filters.platforms.includes(p)}
              onChange={() => update({ platforms: toggle(filters.platforms, p) })}
            />
          ))}
        </div>
      </Group>

      <Group title="Statistici">
        <div className="space-y-4">
          <Select
            label="Mărime audiență"
            placeholder="Oricare"
            value={bucketValue >= 0 ? String(bucketValue) : ''}
            onChange={(e) => {
              const b = e.target.value === '' ? undefined : FOLLOWER_BUCKETS[Number(e.target.value)]
              update({ followersMin: b?.min, followersMax: b?.max })
            }}
            options={FOLLOWER_BUCKETS.map((b, i) => ({ value: String(i), label: b.label }))}
          />
          <Select
            label="Engagement minim"
            placeholder="Oricare"
            value={filters.engagementMin?.toString() ?? ''}
            onChange={(e) => update({ engagementMin: e.target.value ? Number(e.target.value) : undefined })}
            options={[2, 3, 4, 5, 6].map((v) => ({ value: String(v), label: `Peste ${v}%` }))}
          />
          <Select
            label="Buget maxim (tarif de pornire)"
            placeholder="Oricare"
            value={filters.priceMax?.toString() ?? ''}
            onChange={(e) => update({ priceMax: e.target.value ? Number(e.target.value) : undefined })}
            options={[1000, 2000, 3000, 5000, 8000].map((v) => ({ value: String(v), label: `Până la ${v.toLocaleString('ro-RO')} RON` }))}
          />
        </div>
      </Group>

      <Group title="Audiență">
        <div className="space-y-4">
          <Select
            label="Gen predominant"
            placeholder="Oricare"
            value={filters.audienceGender ?? ''}
            onChange={(e) => update({ audienceGender: (e.target.value || undefined) as CreatorFilters['audienceGender'] })}
            options={[{ value: 'female', label: 'Majoritar feminin' }, { value: 'male', label: 'Majoritar masculin' }]}
          />
          <Select
            label="Vârsta predominantă"
            placeholder="Oricare"
            value={filters.audienceAge ?? ''}
            onChange={(e) => update({ audienceAge: e.target.value || undefined })}
            options={['18-24', '25-34', '35-44', '45+'].map((v) => ({ value: v, label: `${v} ani` }))}
          />
          <Select
            label="Țara creatorului"
            placeholder="Oricare"
            value={filters.country ?? ''}
            onChange={(e) => update({ country: e.target.value || undefined })}
            options={['România', 'Moldova'].map((v) => ({ value: v, label: v }))}
          />
          <Select
            label="Limbă conținut"
            placeholder="Oricare"
            value={filters.language ?? ''}
            onChange={(e) => update({ language: e.target.value || undefined })}
            options={['Română', 'Engleză', 'Rusă'].map((v) => ({ value: v, label: v }))}
          />
        </div>
      </Group>

      <Group title="Încredere">
        <Checkbox label="Doar profiluri verificate" checked={filters.verifiedOnly} onChange={(e) => update({ verifiedOnly: e.target.checked })} />
      </Group>
    </div>
  )
}
