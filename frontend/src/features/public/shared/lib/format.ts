const compact = new Intl.NumberFormat('ro-RO', { notation: 'compact', maximumFractionDigits: 1 })
const integer = new Intl.NumberFormat('ro-RO')
const currency = new Intl.NumberFormat('ro-RO', { style: 'currency', currency: 'RON', maximumFractionDigits: 0 })

export const formatCompact = (n: number) => compact.format(n)
export const formatNumber = (n: number) => integer.format(n)
export const formatPrice = (n: number) => currency.format(n)
export const formatPercent = (n: number, digits = 1) =>
  `${n.toLocaleString('ro-RO', { maximumFractionDigits: digits, minimumFractionDigits: digits })}%`

export function totalFollowers(platforms: { followers: number }[]) {
  return platforms.reduce((s, p) => s + p.followers, 0)
}

/** Engagement mediu ponderat cu numărul de urmăritori. */
export function weightedEngagement(platforms: { followers: number; engagementRate: number }[]) {
  const total = totalFollowers(platforms)
  if (!total) return 0
  return platforms.reduce((s, p) => s + p.engagementRate * p.followers, 0) / total
}

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('')
}
