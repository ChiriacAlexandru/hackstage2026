import type { Category, CollaborationType, Platform, ProductCategory, SortOption } from '../types'

export const CATEGORY_LABELS: Record<Category, string> = {
  beauty: 'Beauty', fashion: 'Fashion', fitness: 'Fitness & sport', food: 'Food',
  travel: 'Travel', tech: 'Tech', gaming: 'Gaming', parenting: 'Parenting',
  finance: 'Finanțe personale', lifestyle: 'Lifestyle', music: 'Muzică', education: 'Educație',
}

export const PLATFORM_LABELS: Record<Platform, string> = {
  instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube',
  facebook: 'Facebook', linkedin: 'LinkedIn', twitch: 'Twitch',
}

export const PRODUCT_CATEGORY_LABELS: Record<ProductCategory, string> = {
  gambling: 'Jocuri de noroc', alcohol: 'Alcool', tobacco: 'Tutun & vape', crypto: 'Crypto',
  pharma: 'Medicamente & suplimente', politics: 'Politic', 'fast-food': 'Fast-food',
  beauty: 'Cosmetice', tech: 'Electronice', fashion: 'Modă', food: 'Alimente & băuturi',
  finance: 'Servicii financiare', travel: 'Turism', kids: 'Produse pentru copii',
}

export const COLLABORATION_LABELS: Record<CollaborationType, string> = {
  classic: 'Colaborare clasică',
  'ai-license': 'Reclamă AI (licențiere imagine/voce)',
}

export const SORT_LABELS: Record<SortOption, string> = {
  relevance: 'Relevanță',
  followers: 'Cei mai urmăriți',
  engagement: 'Engagement',
  'price-asc': 'Preț crescător',
  'price-desc': 'Preț descrescător',
}

export const FOLLOWER_BUCKETS = [
  { label: 'Nano (1K–10K)', min: 1_000, max: 10_000 },
  { label: 'Micro (10K–100K)', min: 10_000, max: 100_000 },
  { label: 'Mid (100K–500K)', min: 100_000, max: 500_000 },
  { label: 'Macro (500K+)', min: 500_000, max: undefined },
] as const
