export type Platform = 'instagram' | 'tiktok' | 'youtube' | 'facebook' | 'linkedin' | 'twitch'

export type Category =
  | 'beauty' | 'fashion' | 'fitness' | 'food' | 'travel' | 'tech'
  | 'gaming' | 'parenting' | 'finance' | 'lifestyle' | 'music' | 'education'

/** Categorii de produse pe care creatorul le poate bloca pentru reclame (inclusiv AI). */
export type ProductCategory =
  | 'gambling' | 'alcohol' | 'tobacco' | 'crypto' | 'pharma' | 'politics'
  | 'fast-food' | 'beauty' | 'tech' | 'fashion' | 'food' | 'finance' | 'travel' | 'kids'

export type CollaborationType = 'classic' | 'ai-license'

export interface PlatformStats {
  platform: Platform
  handle: string
  followers: number
  engagementRate: number // procent, ex. 4.2
  avgViews?: number
}

export interface AudienceInsights {
  topCountries: { country: string; share: number }[]
  topCities: { city: string; share: number }[]
  gender: { female: number; male: number; other: number }
  ageGroups: { range: string; share: number }[]
  /** Procent estimat de audiență autentică (analiză AI). */
  authenticity: number
}

export interface Service {
  id: string
  title: string
  description: string
  type: CollaborationType
  priceFrom: number // RON
  deliveryDays?: number
}

export interface PortfolioItem {
  id: string
  title: string
  brand: string
  platform: Platform
  /** URL de imagine autorizată; lipsă => placeholder. */
  imageUrl?: string
  aiGenerated: boolean
  metric?: string
}

export interface AiAnalysis {
  /** Teme de conținut detectate (analiză imagine/video/text). */
  contentThemes: string[]
  tone: string[]
  voiceProfile?: string
  brandSafety: number // 0-100
  /** Câte postări au fost analizate — sub prag scorurile nu se afișează. */
  postsAnalyzed: number
}

export interface Creator {
  id: string
  username: string
  displayName: string
  photoUrl?: string
  location: { city: string; country: string }
  languages: string[]
  categories: Category[]
  bio: string
  verified: boolean
  platforms: PlatformStats[]
  priceFrom: number // RON, cel mai mic tarif
  acceptsAiLicensing: boolean
  blockedCategories: ProductCategory[]
  audience: AudienceInsights
  ai: AiAnalysis
  services: Service[]
  portfolio: PortfolioItem[]
  responseTimeHours: number
  completedCollaborations: number
  rating?: number
  joinedAt: string
  tags: string[]
}

/** Scor de compatibilitate față de o căutare/brief. Este o estimare, nu randament garantat. */
export interface CompatibilityScore {
  overall: number
  breakdown: { label: string; value: number }[]
  reasons: string[]
}

export interface CreatorSearchResult {
  creator: Creator
  /** Lipsește când nu există suficiente date (căutare goală sau analiză insuficientă). */
  compatibility?: CompatibilityScore
  matchedConcepts: string[]
}

export type SortOption = 'relevance' | 'followers' | 'engagement' | 'price-asc' | 'price-desc'

export interface CreatorFilters {
  q: string
  categories: Category[]
  platforms: Platform[]
  followersMin?: number
  followersMax?: number
  engagementMin?: number
  priceMax?: number
  country?: string
  language?: string
  audienceGender?: 'female' | 'male'
  audienceAge?: string
  collaboration?: CollaborationType
  /** Categoria produsului brandului: exclude creatorii care o blochează. */
  productCategory?: ProductCategory
  verifiedOnly: boolean
  sort: SortOption
  page: number
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface MarketplaceStats {
  creators: number
  brands: number
  categories: number
  avgEngagement: number
}
