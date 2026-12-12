import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { Category, CollaborationType, CreatorFilters, Platform, ProductCategory, SortOption } from '../../shared/types'
import { DEFAULT_FILTERS } from '../../api'

const num = (v: string | null) => (v === null || v === '' || isNaN(Number(v)) ? undefined : Number(v))
const list = <T extends string>(v: string | null) => (v ? (v.split(',').filter(Boolean) as T[]) : [])

/** Filtrele sunt sincronizate cu URL-ul => link-uri partajabile și back/forward funcțional. */
export function useCreatorFilters() {
  const [params, setParams] = useSearchParams()

  const filters: CreatorFilters = useMemo(() => ({
    q: params.get('q') ?? '',
    categories: list<Category>(params.get('cat')),
    platforms: list<Platform>(params.get('plat')),
    followersMin: num(params.get('fmin')),
    followersMax: num(params.get('fmax')),
    engagementMin: num(params.get('eng')),
    priceMax: num(params.get('pmax')),
    country: params.get('country') || undefined,
    language: params.get('lang') || undefined,
    audienceGender: (params.get('gender') as CreatorFilters['audienceGender']) || undefined,
    audienceAge: params.get('age') || undefined,
    collaboration: (params.get('collab') as CollaborationType) || undefined,
    productCategory: (params.get('product') as ProductCategory) || undefined,
    verifiedOnly: params.get('verified') === '1',
    sort: (params.get('sort') as SortOption) || DEFAULT_FILTERS.sort,
    page: num(params.get('page')) ?? 1,
  }), [params])

  const update = useCallback((patch: Partial<CreatorFilters>) => {
    const next = { ...filters, page: 1, ...patch }
    const p = new URLSearchParams()
    const set = (k: string, v: string | number | undefined | false) => { if (v !== undefined && v !== '' && v !== false) p.set(k, String(v)) }
    set('q', next.q.trim())
    set('cat', next.categories.join(','))
    set('plat', next.platforms.join(','))
    set('fmin', next.followersMin)
    set('fmax', next.followersMax)
    set('eng', next.engagementMin)
    set('pmax', next.priceMax)
    set('country', next.country)
    set('lang', next.language)
    set('gender', next.audienceGender)
    set('age', next.audienceAge)
    set('collab', next.collaboration)
    set('product', next.productCategory)
    set('verified', next.verifiedOnly && '1')
    if (next.sort !== DEFAULT_FILTERS.sort) set('sort', next.sort)
    if (next.page > 1) set('page', next.page)
    setParams(p)
  }, [filters, setParams])

  const reset = useCallback(() => setParams(filters.q ? { q: filters.q } : {}), [filters.q, setParams])

  const activeCount =
    filters.categories.length + filters.platforms.length +
    [filters.followersMin ?? filters.followersMax, filters.engagementMin, filters.priceMax, filters.country, filters.language,
      filters.audienceGender, filters.audienceAge, filters.collaboration, filters.productCategory].filter((v) => v !== undefined).length +
    (filters.verifiedOnly ? 1 : 0)

  return { filters, update, reset, activeCount }
}
