/**
 * Stratul API pentru creatori (modul Public).
 * - cu VITE_USE_MOCK=false / VITE_API_URL: apeluri reale
 * - cu mock: citește din demoStore.getPublicCreators() (sincronizat cu profilul creatorului & brandului)
 */
import { USE_MOCK } from '@/config/app';
import { demoStore } from '@/core/demoStore';
import type { CompatibilityScore, Creator, CreatorFilters, CreatorSearchResult, MarketplaceStats, Paginated } from '../shared/types';
import { totalFollowers, weightedEngagement } from '../shared/lib/format';
import { ApiError, http } from './client';
import { compatibility, detectConcepts, semanticMatch } from '../mocks/semanticSearch';
import { delay, maybeFail } from '../mocks/delay';

export const PAGE_SIZE = 9;

export const DEFAULT_FILTERS: CreatorFilters = {
  q: '', categories: [], platforms: [], verifiedOnly: false, sort: 'relevance', page: 1,
};

export async function getFeaturedCreators(): Promise<Creator[]> {
  if (!USE_MOCK) return http('/creators/featured');
  await delay(); maybeFail();
  return demoStore.getPublicCreators().filter((c) => c.verified).slice(0, 4);
}

export async function getCreatorByUsername(username: string): Promise<Creator> {
  if (!USE_MOCK) return http(`/creators/${encodeURIComponent(username)}`);
  await delay(); maybeFail();
  const c = demoStore.getPublicCreators().find((x) => x.username.toLowerCase() === username.toLowerCase());
  if (!c) throw new ApiError('Profil inexistent', 404);
  return c;
}

export async function getSimilarCreators(creator: Creator): Promise<Creator[]> {
  if (!USE_MOCK) return http(`/creators/${encodeURIComponent(creator.username)}/similar`);
  await delay(200);
  return demoStore
    .getPublicCreators()
    .filter((c) => c.id !== creator.id && c.categories.some((k) => creator.categories.includes(k)))
    .slice(0, 3);
}

export async function getMarketplaceStats(): Promise<MarketplaceStats> {
  if (!USE_MOCK) return http('/marketplace/stats');
  await delay(200);
  const creators = demoStore.getPublicCreators();
  return {
    creators: creators.length,
    brands: 1,
    categories: new Set(creators.flatMap((c) => c.categories)).size,
    avgEngagement: creators.reduce((s, c) => s + weightedEngagement(c.platforms), 0) / Math.max(1, creators.length),
  };
}

export interface SearchResponse extends Paginated<CreatorSearchResult> {
  interpretedConcepts: string[];
}

export async function searchCreators(filters: CreatorFilters): Promise<SearchResponse> {
  if (!USE_MOCK) return http('/creators/search', { method: 'POST', body: JSON.stringify(filters) });
  await delay(); maybeFail();

  const creators = demoStore.getPublicCreators();
  const hasQuery = filters.q.trim().length > 0;
  let results: (CreatorSearchResult & { relevance: number })[] = creators.map((creator) => {
    const match = semanticMatch(creator, filters.q);
    return { creator, relevance: match.relevance, matchedConcepts: match.matchedConcepts, compatibility: compatibility(creator, match, filters) };
  });

  results = results.filter(({ creator: c, relevance }) => {
    const followers = totalFollowers(c.platforms);
    const eng = weightedEngagement(c.platforms);
    if (hasQuery && relevance < 0.2) return false;
    if (filters.categories.length && !c.categories.some((k) => filters.categories.includes(k))) return false;
    if (filters.platforms.length && !c.platforms.some((p) => filters.platforms.includes(p.platform))) return false;
    if (filters.followersMin !== undefined && followers < filters.followersMin) return false;
    if (filters.followersMax !== undefined && followers > filters.followersMax) return false;
    if (filters.engagementMin !== undefined && eng < filters.engagementMin) return false;
    if (filters.priceMax !== undefined && c.priceFrom > filters.priceMax) return false;
    if (filters.country && c.location.country !== filters.country) return false;
    if (filters.language && !c.languages.includes(filters.language)) return false;
    if (filters.audienceGender && c.audience.gender[filters.audienceGender] < 55) return false;
    if (filters.audienceAge) {
      const top = [...c.audience.ageGroups].sort((a, b) => b.share - a.share)[0];
      if (top?.range !== filters.audienceAge) return false;
    }
    if (filters.collaboration === 'ai-license' && !c.acceptsAiLicensing) return false;
    if (filters.productCategory && c.blockedCategories.includes(filters.productCategory)) return false;
    if (filters.verifiedOnly && !c.verified) return false;
    return true;
  });

  const by = {
    relevance: (a: typeof results[0], b: typeof results[0]) =>
      (b.compatibility?.overall ?? 0) - (a.compatibility?.overall ?? 0) || b.relevance - a.relevance || totalFollowers(b.creator.platforms) - totalFollowers(a.creator.platforms),
    followers: (a: typeof results[0], b: typeof results[0]) => totalFollowers(b.creator.platforms) - totalFollowers(a.creator.platforms),
    engagement: (a: typeof results[0], b: typeof results[0]) => weightedEngagement(b.creator.platforms) - weightedEngagement(a.creator.platforms),
    'price-asc': (a: typeof results[0], b: typeof results[0]) => a.creator.priceFrom - b.creator.priceFrom,
    'price-desc': (a: typeof results[0], b: typeof results[0]) => b.creator.priceFrom - a.creator.priceFrom,
  }[filters.sort];
  results.sort(by);

  const start = (filters.page - 1) * PAGE_SIZE;
  return {
    items: results.slice(start, start + PAGE_SIZE).map(({ relevance: _r, ...rest }) => rest),
    total: results.length,
    page: filters.page,
    pageSize: PAGE_SIZE,
    interpretedConcepts: hasQuery ? detectConcepts(filters.q) : [],
  };
}

export async function getCompatibility(creator: Creator, q: string): Promise<CompatibilityScore | undefined> {
  if (!USE_MOCK) return http(`/creators/${encodeURIComponent(creator.username)}/compatibility?q=${encodeURIComponent(q)}`);
  await delay(200);
  return compatibility(creator, semanticMatch(creator, q), { ...DEFAULT_FILTERS, q });
}

export async function checkUsernameAvailable(username: string): Promise<boolean> {
  if (!USE_MOCK) return (await http<{ available: boolean }>(`/creators/username-available?u=${encodeURIComponent(username)}`)).available;
  await delay(250);
  return !demoStore.getPublicCreators().some((c) => c.username.toLowerCase() === username.toLowerCase());
}
