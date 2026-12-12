/**
 * ⚠️ DATE DEMO — profiluri fictive, generate pentru prototip.
 * Nu reprezintă persoane reale. Nu importa acest fișier direct din UI:
 * folosește stratul API din src/api (care decide între mock și backend).
 */
import type { AudienceInsights, Category, Creator, Platform, PlatformStats, ProductCategory, Service } from '../shared/types'

interface Seed {
  username: string
  displayName: string
  city: string
  country?: string
  categories: Category[]
  bio: string
  tags: string[]
  platforms: [Platform, number, number][] // platformă, urmăritori, engagement %
  priceFrom: number
  ai: boolean
  blocked: ProductCategory[]
  female: number
  age: string // grupa dominantă
  themes: string[]
  tone: string[]
  voice?: string
  posts: number
  safety: number
  verified?: boolean
  languages?: string[]
}

const AGE_RANGES = ['13-17', '18-24', '25-34', '35-44', '45+']

function audience(s: Seed): AudienceInsights {
  const dominant = AGE_RANGES.indexOf(s.age)
  const shares = AGE_RANGES.map((_, i) => (i === dominant ? 42 : Math.max(4, 22 - Math.abs(i - dominant) * 8)))
  const sum = shares.reduce((a, b) => a + b, 0)
  return {
    topCountries: [
      { country: s.country ?? 'România', share: 78 },
      { country: 'Moldova', share: 8 },
      { country: 'Italia', share: 5 },
    ],
    topCities: [
      { city: s.city, share: 31 },
      { city: s.city === 'București' ? 'Cluj-Napoca' : 'București', share: 18 },
      { city: 'Iași', share: 9 },
    ],
    gender: { female: s.female, male: 100 - s.female - 2, other: 2 },
    ageGroups: AGE_RANGES.map((range, i) => ({ range, share: Math.round((shares[i]! / sum) * 100) })),
    authenticity: Math.min(97, 78 + Math.round(s.safety / 8)),
  }
}

function services(s: Seed): Service[] {
  const list: Service[] = [
    { id: `${s.username}-s1`, title: 'Postare dedicată', description: 'O postare (foto/carusel sau video scurt) cu brief agreat și o rundă de revizii.', type: 'classic', priceFrom: s.priceFrom, deliveryDays: 7 },
    { id: `${s.username}-s2`, title: 'Pachet campanie lunară', description: '4 materiale + stories, raport de performanță la final.', type: 'classic', priceFrom: Math.round(s.priceFrom * 3.4), deliveryDays: 30 },
  ]
  if (s.ai) {
    list.push({
      id: `${s.username}-s3`,
      title: 'Licență reclamă AI (imagine + voce)',
      description: 'Reclamă generată cu AI pe baza imaginii și vocii, cu aprobarea creatorului înainte de publicare. Durată licență: 30 zile, online.',
      type: 'ai-license',
      priceFrom: Math.round(s.priceFrom * 0.6),
      deliveryDays: 3,
    })
  }
  return list
}

function platforms(s: Seed): PlatformStats[] {
  return s.platforms.map(([platform, followers, engagementRate]) => ({
    platform,
    handle: `@${s.username}`,
    followers,
    engagementRate,
    avgViews: platform === 'tiktok' || platform === 'youtube' ? Math.round(followers * (engagementRate / 10) * 3) : undefined,
  }))
}

const seeds: Seed[] = [
  { username: 'andreea.glow', displayName: 'Andreea Marin', city: 'București', categories: ['beauty', 'lifestyle'], bio: 'Skincare fără filtre, rutine pentru ten sensibil și recenzii oneste de produse dermato-cosmetice.', tags: ['skincare', 'ten sensibil', 'recenzii', 'dermatocosmetice', 'machiaj natural'], platforms: [['instagram', 186_000, 4.6], ['tiktok', 241_000, 7.1]], priceFrom: 2800, ai: true, blocked: ['gambling', 'tobacco', 'crypto'], female: 84, age: '25-34', themes: ['skincare', 'rutine de dimineață', 'unboxing'], tone: ['cald', 'educativ'], voice: 'Voce caldă, ritm calm, dicție clară', posts: 412, safety: 96, verified: true },
  { username: 'vlad.runs', displayName: 'Vlad Ionescu', city: 'Cluj-Napoca', categories: ['fitness', 'lifestyle'], bio: 'Alergare montană, pregătire pentru maraton și nutriție sportivă pe înțelesul tuturor.', tags: ['alergare', 'maraton', 'nutriție sportivă', 'outdoor', 'trail running'], platforms: [['instagram', 64_000, 5.8], ['youtube', 38_000, 6.4]], priceFrom: 1500, ai: true, blocked: ['gambling', 'alcohol', 'tobacco', 'fast-food'], female: 38, age: '25-34', themes: ['antrenamente', 'competiții', 'echipament'], tone: ['motivațional', 'tehnic'], voice: 'Voce energică, ton motivațional', posts: 268, safety: 98, verified: true },
  { username: 'chef.ilinca', displayName: 'Ilinca Dobre', city: 'Iași', categories: ['food', 'parenting'], bio: 'Rețete rapide pentru familii ocupate, gătit sănătos cu ingrediente de sezon din piață.', tags: ['rețete', 'gătit acasă', 'mâncare sănătoasă', 'familie', 'meal prep'], platforms: [['instagram', 122_000, 3.9], ['facebook', 210_000, 2.4], ['tiktok', 95_000, 6.2]], priceFrom: 2200, ai: false, blocked: ['gambling', 'alcohol', 'politics'], female: 81, age: '35-44', themes: ['rețete', 'cumpărături', 'bucătărie'], tone: ['prietenos', 'practic'], posts: 530, safety: 97, verified: true },
  { username: 'tudor.tech', displayName: 'Tudor Popa', city: 'București', categories: ['tech', 'education'], bio: 'Review-uri de gadgeturi, telefoane și laptopuri, explicate simplu, plus tutoriale de productivitate.', tags: ['gadgeturi', 'review telefoane', 'laptopuri', 'productivitate', 'smart home'], platforms: [['youtube', 412_000, 4.1], ['tiktok', 168_000, 5.5]], priceFrom: 4800, ai: true, blocked: ['gambling', 'politics'], female: 22, age: '18-24', themes: ['unboxing', 'comparații', 'tutoriale'], tone: ['analitic', 'umor'], voice: 'Voce gravă, ritm alert, umor sec', posts: 389, safety: 92, verified: true },
  { username: 'maria.travels', displayName: 'Maria Stan', city: 'Brașov', categories: ['travel', 'lifestyle'], bio: 'City-break-uri accesibile, cazări boutique și trasee prin munții României.', tags: ['călătorii', 'city break', 'munte', 'hoteluri', 'buget mic'], platforms: [['instagram', 298_000, 3.2], ['tiktok', 140_000, 5.9]], priceFrom: 3500, ai: true, blocked: ['gambling', 'tobacco'], female: 68, age: '25-34', themes: ['peisaje', 'hoteluri', 'ghiduri'], tone: ['inspirațional', 'cald'], voice: 'Voce luminoasă, ritm narativ', posts: 604, safety: 95 },
  { username: 'radu.plays', displayName: 'Radu Constantinescu', city: 'Timișoara', categories: ['gaming', 'tech'], bio: 'Stream-uri zilnice, review-uri de jocuri indie și setup-uri de gaming pe buget.', tags: ['gaming', 'stream', 'jocuri indie', 'pc setup', 'periferice'], platforms: [['twitch', 54_000, 8.2], ['youtube', 132_000, 4.9], ['tiktok', 88_000, 6.6]], priceFrom: 1900, ai: false, blocked: ['politics', 'pharma'], female: 18, age: '18-24', themes: ['gameplay', 'hardware', 'comunitate'], tone: ['energic', 'umor'], posts: 210, safety: 84 },
  { username: 'bianca.style', displayName: 'Bianca Lazăr', city: 'București', categories: ['fashion', 'beauty'], bio: 'Ținute de birou și weekend, brand-uri românești de design și capsule wardrobe.', tags: ['modă', 'ținute', 'designeri români', 'capsule wardrobe', 'sustenabil'], platforms: [['instagram', 512_000, 2.8], ['tiktok', 330_000, 4.4]], priceFrom: 6500, ai: true, blocked: ['gambling', 'fast-food', 'crypto'], female: 88, age: '25-34', themes: ['outfit-uri', 'shopping', 'try-on'], tone: ['elegant', 'direct'], voice: 'Voce clară, ritm mediu, ton încrezător', posts: 721, safety: 94, verified: true },
  { username: 'alex.bani', displayName: 'Alexandru Neagu', city: 'Cluj-Napoca', categories: ['finance', 'education'], bio: 'Educație financiară: bugete, economisire, investiții pe termen lung. Fără promisiuni de îmbogățire rapidă.', tags: ['finanțe personale', 'investiții', 'economisire', 'buget', 'ETF'], platforms: [['youtube', 96_000, 5.2], ['instagram', 71_000, 4.8], ['linkedin', 24_000, 3.1]], priceFrom: 2600, ai: true, blocked: ['gambling', 'crypto', 'politics'], female: 35, age: '25-34', themes: ['explicații', 'grafice', 'studii de caz'], tone: ['calm', 'educativ'], voice: 'Voce calmă, articulată', posts: 176, safety: 99, verified: true },
  { username: 'ioana.mama', displayName: 'Ioana Rusu', city: 'Constanța', categories: ['parenting', 'lifestyle'], bio: 'Mamă de doi, sfaturi practice pentru primii ani, activități educative și produse testate acasă.', tags: ['parenting', 'bebeluși', 'activități copii', 'educație timpurie', 'familie'], platforms: [['instagram', 143_000, 4.3], ['facebook', 88_000, 2.9]], priceFrom: 2000, ai: false, blocked: ['gambling', 'alcohol', 'tobacco', 'crypto'], female: 91, age: '25-34', themes: ['familie', 'jucării', 'rutine'], tone: ['empatic', 'practic'], posts: 455, safety: 98 },
  { username: 'sorin.beats', displayName: 'Sorin Matei', city: 'București', categories: ['music', 'lifestyle'], bio: 'Producător și DJ. Behind-the-scenes din studio, echipament audio și festivaluri.', tags: ['muzică', 'producție', 'dj', 'festivaluri', 'audio'], platforms: [['tiktok', 612_000, 6.9], ['instagram', 205_000, 3.4]], priceFrom: 5200, ai: true, blocked: ['politics'], female: 47, age: '18-24', themes: ['studio', 'concerte', 'echipament'], tone: ['energic', 'creativ'], voice: 'Voce joasă, ritm rapid', posts: 340, safety: 86 },
  { username: 'elena.verde', displayName: 'Elena Georgescu', city: 'Sibiu', categories: ['lifestyle', 'food'], bio: 'Viață sustenabilă, zero waste, grădinărit urban și produse locale.', tags: ['sustenabilitate', 'zero waste', 'grădinărit', 'produse locale', 'eco'], platforms: [['instagram', 8_400, 7.8], ['tiktok', 6_100, 9.2]], priceFrom: 450, ai: true, blocked: ['gambling', 'fast-food', 'tobacco', 'alcohol'], female: 76, age: '25-34', themes: ['grădină', 'DIY', 'bucătărie'], tone: ['autentic', 'calm'], voice: 'Voce caldă, ritm lent', posts: 38, safety: 99 },
  { username: 'mihai.fit', displayName: 'Mihai Barbu', city: 'Oradea', categories: ['fitness'], bio: 'Antrenor personal: forță, mobilitate, antrenamente acasă pentru începători.', tags: ['sală', 'antrenament acasă', 'forță', 'începători', 'mobilitate'], platforms: [['tiktok', 74_000, 8.4], ['instagram', 39_000, 5.1]], priceFrom: 1100, ai: false, blocked: ['gambling', 'tobacco', 'fast-food'], female: 44, age: '18-24', themes: ['exerciții', 'transformări', 'nutriție'], tone: ['motivațional', 'direct'], posts: 290, safety: 93 },
  { username: 'carla.learns', displayName: 'Carla Moldovan', city: 'Chișinău', country: 'Moldova', categories: ['education', 'tech'], bio: 'Învăț programare în public și explic AI pentru non-tehniști. Resurse gratuite pentru studenți.', tags: ['programare', 'AI', 'studenți', 'carieră tech', 'învățare'], platforms: [['linkedin', 31_000, 4.7], ['tiktok', 52_000, 7.3], ['youtube', 18_000, 5.8]], priceFrom: 900, ai: true, blocked: ['gambling', 'crypto'], female: 52, age: '18-24', themes: ['tutoriale', 'carieră', 'tool-uri AI'], tone: ['entuziast', 'educativ'], voice: 'Voce vioaie, dicție clară', posts: 142, safety: 97, languages: ['Română', 'Engleză', 'Rusă'] },
  { username: 'dan.auto', displayName: 'Dan Cristea', city: 'Pitești', categories: ['tech', 'lifestyle'], bio: 'Mașini electrice, test drive-uri și costuri reale de întreținere.', tags: ['mașini electrice', 'test drive', 'auto', 'mobilitate', 'încărcare'], platforms: [['youtube', 188_000, 3.6], ['facebook', 120_000, 2.2]], priceFrom: 3900, ai: false, blocked: ['gambling', 'alcohol'], female: 15, age: '35-44', themes: ['test drive', 'comparații', 'road trip'], tone: ['tehnic', 'relaxat'], posts: 12, safety: 90 },
]

const BRANDS = ['Brand demo A', 'Brand demo B', 'Brand demo C', 'Brand demo D']

export const MOCK_CREATORS: Creator[] = seeds.map((s, i) => ({
  id: `cr_${i + 1}`,
  username: s.username,
  displayName: s.displayName,
  photoUrl: undefined, // fără fotografii reale în demo: se afișează placeholder
  location: { city: s.city, country: s.country ?? 'România' },
  languages: s.languages ?? ['Română', 'Engleză'],
  categories: s.categories,
  bio: s.bio,
  verified: !!s.verified,
  platforms: platforms(s),
  priceFrom: s.priceFrom,
  acceptsAiLicensing: s.ai,
  blockedCategories: s.blocked,
  audience: audience(s),
  ai: { contentThemes: s.themes, tone: s.tone, voiceProfile: s.voice, brandSafety: s.safety, postsAnalyzed: s.posts },
  services: services(s),
  portfolio: [0, 1, 2].map((k) => ({
    id: `${s.username}-p${k}`,
    title: `${s.themes[k % s.themes.length]!.replace(/^./, (c) => c.toUpperCase())} — campanie`,
    brand: BRANDS[(i + k) % BRANDS.length]!,
    platform: s.platforms[k % s.platforms.length]![0],
    aiGenerated: s.ai && k === 2,
    metric: `${(s.platforms[0]![2] + k * 0.4).toFixed(1)}% engagement`,
  })),
  responseTimeHours: 2 + (i * 7) % 30,
  completedCollaborations: s.posts > 100 ? 8 + (i * 13) % 60 : i % 3,
  rating: s.posts > 100 ? 4.5 + ((i * 3) % 5) / 10 : undefined,
  joinedAt: new Date(2025, (i * 2) % 12, 1 + i).toISOString(),
  tags: s.tags,
}))
