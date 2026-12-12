import { USE_MOCK } from '@/config/app';
import { useSyncExternalStore } from 'react';
import {
  AI_MATCHING_COST_CREDITS,
  MESSAGE_COST_CREDITS,
  PLATFORM_COMMISSION_RATE,
} from '@/config/app';
import { CREDIT_COSTS, CREDIT_PACKS } from '@/config/pricing';
import type * as B from '@/features/brand/api/types';
import * as brandMock from '@/features/brand/api/mock/data';
import type * as C from '@/features/creator/api/types';
import * as creatorMock from '@/features/creator/api/mock/data';
import { MOCK_CREATORS } from '@/features/public/mocks/creators';
import type { Category, Creator, Platform as PublicPlatform, ProductCategory } from '@/features/public/shared/types';

export interface AppNotification {
  id: string;
  audience: 'brand' | 'creator';
  title: string;
  body: string;
  kind: 'approval' | 'message' | 'license' | 'campaign' | 'request' | 'payment' | 'system';
  to: string;
  createdAt: string;
  read: boolean;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  organization?: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface UnifiedCreative extends B.BrandCreative {
  brandName: string;
  submittedAt: string;
  expiresAt: string;
}

export interface UnifiedConversation {
  id: string;
  brandName: string;
  brandContact: string;
  creatorId: string;
  creatorName: string;
  creatorHandle: string;
  topic: string;
  creditsPaid: number;
  brandUnread: number;
  creatorUnread: number;
  lastMessage: string;
  updatedAt: string;
}

export interface UnifiedMessage {
  id: string;
  conversationId: string;
  from: 'brand' | 'creator';
  text: string;
  at: string;
}

export interface LinkedCreatorRequest extends C.CollabRequest {
  brandCollabId?: string;
}

export interface LinkedCreatorCollab extends C.Collaboration {
  brandCollabId?: string;
}

export interface LinkedCreatorLicense extends C.License {
  brandLicenseId?: string;
}

export interface DemoStoreState {
  // Brand state
  company: B.BrandCompany;
  products: B.BrandProduct[];
  campaigns: B.BrandCampaign[];
  brandCollaborations: B.BrandCollaboration[];
  brandLicenses: B.BrandLicense[];
  creditsData: B.BrandCreditsData;
  invoices: B.BrandInvoice[];
  favorites: Record<string, boolean>;

  // Creator (@ana.demo) state
  creatorProfile: C.CreatorProfile;
  socialAccounts: C.SocialAccount[];
  contentAnalysis: C.ContentAnalysis;
  audience: C.AudienceData;
  digitalTwin: C.DigitalTwin;
  creatorServices: C.Service[];
  creatorRequests: LinkedCreatorRequest[];
  creatorCollaborations: LinkedCreatorCollab[];
  creatorLicenses: LinkedCreatorLicense[];
  creatorRestrictions: C.Restrictions;
  creatorHistory: C.Creative[];
  creatorEarnings: C.Earnings;
  creatorSettings: C.AccountSettings;

  // Shared cross-portal entities
  creatives: UnifiedCreative[];
  conversations: UnifiedConversation[];
  messages: UnifiedMessage[];
  notifications: AppNotification[];
  contactInquiries: ContactInquiry[];
}

const STORAGE_KEY = 'marketplace_demo_store_v1';

const CATEGORY_TO_KEY: Record<string, Category> = {
  beauty: 'beauty',
  fashion: 'fashion',
  modă: 'fashion',
  fitness: 'fitness',
  food: 'food',
  travel: 'travel',
  tech: 'tech',
  gaming: 'gaming',
  parenting: 'parenting',
  finance: 'finance',
  business: 'finance',
  lifestyle: 'lifestyle',
  music: 'music',
  education: 'education',
};

const RESTRICTION_TO_PRODUCT_CAT: Array<[string, ProductCategory]> = [
  ['jocuri de noroc', 'gambling'],
  ['pariuri', 'gambling'],
  ['alcool', 'alcohol'],
  ['tutun', 'tobacco'],
  ['vape', 'tobacco'],
  ['crypto', 'crypto'],
  ['politic', 'politics'],
  ['fast-food', 'fast-food'],
  ['slăbit', 'pharma'],
];

function mapRestrictionToProductCategory(label: string): ProductCategory | undefined {
  const low = label.toLowerCase();
  for (const [needle, code] of RESTRICTION_TO_PRODUCT_CAT) {
    if (low.includes(needle)) return code;
  }
  return undefined;
}

function createInitialState(): DemoStoreState {
  const brandName = brandMock.company.name;

  const extraPublicAsBrandOnly: Record<string, Partial<B.BrandInfluencer>> = {
    'ana.demo': {
      id: 'inf-1',
      matchScore: 94,
      matchConfidence: 'high',
      matchReasons: [
        'Audiență 74% femei 18–34 ani în urbanul mare din România',
        'Ton educativ și autentic, aliniat cu valorile Lumina Skincare',
        'Licențiere imagine + voce activă pentru categoria Beauty',
      ],
      favorite: true,
    },
  };
  void extraPublicAsBrandOnly;

  const favorites: Record<string, boolean> = {
    'inf-1': true,
    'inf-2': true,
    'andreea.glow': true,
  };

  const initialCreatives: UnifiedCreative[] = [
    ...brandMock.creatives.map((c) => ({
      ...c,
      brandName,
      submittedAt: c.createdAt,
      expiresAt: '2026-12-28',
    })),
    {
      id: 'cr-ext-1',
      brandName: 'Demo Cosmetics',
      campaignId: 'cmp-ext-1',
      campaignName: 'Lansare Rujuri Mate',
      productName: 'Ruj mat Nude 03',
      creatorId: 'inf-1',
      creatorName: 'Ana Demo',
      creatorHandle: '@ana.demo',
      format: 'Imagine 1:1 (Feed)',
      channel: 'Instagram Feed',
      duration: '—',
      usesImage: true,
      usesVoice: false,
      script: '—',
      caption: 'Nuanța mea de zi cu zi. #reclamă #generatAI',
      cta: 'Descoperă nuanța',
      status: 'pending_approval',
      creditsUsed: 8,
      createdAt: '2026-12-07',
      updatedAt: '2026-12-07',
      submittedAt: '2026-12-07',
      expiresAt: '2026-12-26',
    },
    {
      id: 'cr-ext-2',
      brandName: 'Demo Cosmetics',
      campaignId: 'cmp-ext-1',
      campaignName: 'Lansare Rujuri Mate',
      productName: 'Ruj mat Berry 07',
      creatorId: 'inf-1',
      creatorName: 'Ana Demo',
      creatorHandle: '@ana.demo',
      format: 'Banner 1200×628',
      channel: 'Display web',
      duration: '—',
      usesImage: true,
      usesVoice: false,
      script: '—',
      caption: 'Rezistă toată ziua, fără senzație de uscare. #reclamă',
      cta: 'Vezi colecția',
      status: 'pending_approval',
      creditsUsed: 8,
      createdAt: '2026-12-06',
      updatedAt: '2026-12-06',
      submittedAt: '2026-12-06',
      expiresAt: '2026-12-24',
    },
  ];

  const initialConversations: UnifiedConversation[] = [
    {
      id: 'bconv-1',
      brandName,
      brandContact: 'Andrei, Marketing',
      creatorId: 'inf-1',
      creatorName: 'Ana Demo',
      creatorHandle: '@ana.demo',
      topic: 'Aprobare reclamă AI — Ser Vitamina C',
      creditsPaid: MESSAGE_COST_CREDITS,
      brandUnread: 1,
      creatorUnread: 1,
      lastMessage: 'Am văzut varianta nouă de scenariu, îmi place tonul. O aprob azi după-amiază!',
      updatedAt: '2026-12-08T15:42',
    },
    {
      id: 'bconv-2',
      brandName,
      brandContact: 'Andrei, Marketing',
      creatorId: 'inf-2',
      creatorName: 'Andreea Glow',
      creatorHandle: '@andreea.glow',
      topic: 'Revizie Reel — Lansare Ser Vitamina C',
      creditsPaid: MESSAGE_COST_CREDITS,
      brandUnread: 1,
      creatorUnread: 0,
      lastMessage: 'Am încărcat draft-ul video în secțiunea Colaborări. Îmi spuneți dacă ajustăm ceva la final.',
      updatedAt: '2026-12-08T11:05',
    },
    {
      id: 'bconv-3',
      brandName,
      brandContact: 'Andrei, Marketing',
      creatorId: 'inf-3',
      creatorName: 'Radu Pop',
      creatorHandle: '@radu.wellness',
      topic: 'Campanie SPF 50 primăvară',
      creditsPaid: MESSAGE_COST_CREDITS,
      brandUnread: 0,
      creatorUnread: 0,
      lastMessage: 'A ajuns coletul cu fluidul SPF 50, filmez integrarea marți dimineață.',
      updatedAt: '2026-12-07T16:40',
    },
    {
      id: 'cv2',
      brandName: 'Demo Outdoor Co.',
      brandContact: 'Radu, Brand Manager',
      creatorId: 'inf-1',
      creatorName: 'Ana Demo',
      creatorHandle: '@ana.demo',
      topic: 'Ofertă colaborare — Geacă de iarnă',
      creditsPaid: MESSAGE_COST_CREDITS,
      brandUnread: 0,
      creatorUnread: 1,
      lastMessage: 'Ți-am trimis cererea de colaborare.',
      updatedAt: '2026-12-07T10:05',
    },
    {
      id: 'cv3',
      brandName: 'Demo Cosmetics',
      brandContact: 'Elena, PR',
      creatorId: 'inf-1',
      creatorName: 'Ana Demo',
      creatorHandle: '@ana.demo',
      topic: 'Campanie Rujuri Mate',
      creditsPaid: MESSAGE_COST_CREDITS,
      brandUnread: 0,
      creatorUnread: 0,
      lastMessage: 'Mulțumim, reel-ul arată super!',
      updatedAt: '2026-12-02T18:20',
    },
  ];

  const initialMessages: UnifiedMessage[] = [
    {
      id: 'bm1',
      conversationId: 'bconv-1',
      from: 'brand',
      text: 'Bună, Ana! Am trimis în AI Studio varianta actualizată a reclamei pentru Serul Vitamina C, cu textul revizuit fără exagerări.',
      at: '2026-12-08T10:15',
    },
    {
      id: 'bm2',
      conversationId: 'bconv-1',
      from: 'creator',
      text: 'Bună, Andrei! Mulțumesc mult pentru ajustare. Mă uit acum peste previzualizare.',
      at: '2026-12-08T11:02',
    },
    {
      id: 'bm3',
      conversationId: 'bconv-1',
      from: 'creator',
      text: 'Am văzut varianta nouă de scenariu, îmi place tonul. O aprob azi după-amiază!',
      at: '2026-12-08T15:42',
    },
    {
      id: 'bm4',
      conversationId: 'bconv-2',
      from: 'brand',
      text: 'Salut, Andreea! Cum merge montajul pentru Reel-ul cu Serul Vitamina C?',
      at: '2026-12-08T09:30',
    },
    {
      id: 'bm5',
      conversationId: 'bconv-2',
      from: 'creator',
      text: 'Am încărcat draft-ul video în secțiunea Colaborări. Îmi spuneți dacă ajustăm ceva la final.',
      at: '2026-12-08T11:05',
    },
    {
      id: 'bm6',
      conversationId: 'bconv-3',
      from: 'creator',
      text: 'A ajuns coletul cu fluidul SPF 50, filmez integrarea marți dimineață.',
      at: '2026-12-07T16:40',
    },
    {
      id: 'm4',
      conversationId: 'cv2',
      from: 'brand',
      text: 'Salut! Ți-am trimis cererea de colaborare pentru campania de iarnă.',
      at: '2026-12-07T10:05',
    },
    {
      id: 'm5',
      conversationId: 'cv3',
      from: 'brand',
      text: 'Mulțumim, reel-ul arată super!',
      at: '2026-12-02T18:20',
    },
  ];

  const initialNotifications: AppNotification[] = [
    {
      id: 'n-b1',
      audience: 'brand',
      title: 'Reclamă AI în așteptare',
      body: 'Ana Demo (@ana.demo) are o reclamă AI nouă pentru Ser Vitamina C 15% care așteaptă aprobarea.',
      kind: 'approval',
      to: '/brand/creatives',
      createdAt: '2026-12-08T15:45',
      read: false,
    },
    {
      id: 'n-b2',
      audience: 'brand',
      title: 'Livrabil nou încărcat',
      body: 'Andreea Glow a încărcat draft-ul video pentru campania „Lansare Ser Vitamina C 15%”.',
      kind: 'campaign',
      to: '/brand/collaborations',
      createdAt: '2026-12-08T11:06',
      read: false,
    },
    {
      id: 'n-b3',
      audience: 'brand',
      title: 'Mesaj nou de la Ana Demo',
      body: '„Am văzut varianta nouă de scenariu, îmi place tonul. O aprob azi după-amiază!”',
      kind: 'message',
      to: '/brand/messages?creator=ana.demo',
      createdAt: '2026-12-08T15:42',
      read: false,
    },
    {
      id: 'n-b4',
      audience: 'brand',
      title: 'Licență aproape de expirare',
      body: 'Licența cu Ana Demo (@ana.demo) expiră curând. Poți solicita prelungirea.',
      kind: 'license',
      to: '/brand/licenses',
      createdAt: '2026-12-07T09:00',
      read: true,
    },
    {
      id: 'n-c1',
      audience: 'creator',
      title: '3 reclame AI așteaptă aprobarea ta',
      body: 'Lumina Skincare SRL și Demo Cosmetics au trimis materiale spre revizuire.',
      kind: 'approval',
      to: '/creator/approvals',
      createdAt: '2026-12-08T14:20',
      read: false,
    },
    {
      id: 'n-c2',
      audience: 'creator',
      title: 'Cerere nouă de colaborare',
      body: 'Lumina Skincare SRL propune 5.000 RON pentru „Ser cu vitamina C”.',
      kind: 'request',
      to: '/creator/requests',
      createdAt: '2026-12-08T10:00',
      read: false,
    },
    {
      id: 'n-c3',
      audience: 'creator',
      title: 'Mesaj nou de la Lumina Skincare SRL',
      body: 'Andrei a trimis un mesaj despre scenariul reclamei AI.',
      kind: 'message',
      to: '/creator/messages?brand=Lumina%20Skincare%20SRL',
      createdAt: '2026-12-08T10:15',
      read: false,
    },
    {
      id: 'n-c4',
      audience: 'creator',
      title: 'Token YouTube expirat',
      body: 'Reconectează contul YouTube pentru a menține statisticile și scorul AI la zi.',
      kind: 'system',
      to: '/creator/social-accounts',
      createdAt: '2026-12-06T12:00',
      read: true,
    },
  ];

  const creatorRequests: LinkedCreatorRequest[] = creatorMock.requests.map((r) =>
    r.brand === 'Brand Demo Skincare' ? { ...r, brand: brandName } : { ...r },
  );

  const creatorCollaborations: LinkedCreatorCollab[] = creatorMock.collaborations.map((c) =>
    c.brand === 'Brand Demo Skincare' ? { ...c, brand: brandName } : { ...c },
  );

  const creatorLicenses: LinkedCreatorLicense[] = creatorMock.licenses.map((l) =>
    l.id === 'l1'
      ? { ...l, brand: brandName, product: 'Ser Vitamina C 15% + Acid Ferulic', brandLicenseId: 'lic-1' }
      : l.brand === 'Brand Demo Skincare'
        ? { ...l, brand: brandName }
        : { ...l },
  );

  return {
    company: structuredClone(brandMock.company),
    products: structuredClone(brandMock.products),
    campaigns: structuredClone(brandMock.campaigns),
    brandCollaborations: structuredClone(brandMock.collaborations),
    brandLicenses: structuredClone(brandMock.licenses),
    creditsData: {
      ...structuredClone(brandMock.creditsData),
      packs: CREDIT_PACKS.map((p) => ({
        id: p.id,
        name: p.name,
        credits: p.credits,
        bonus: p.bonus,
        priceRon: p.priceRon,
        popular: p.popular,
        description: p.description,
      })),
      costs: CREDIT_COSTS.filter((c) => c.credits > 0),
    },
    invoices: structuredClone(brandMock.invoices),
    favorites,

    creatorProfile: {
      ...structuredClone(creatorMock.profile),
      publicUrl: '/@ana.demo',
      messagePriceCredits: MESSAGE_COST_CREDITS,
    },
    socialAccounts: structuredClone(creatorMock.socialAccounts),
    contentAnalysis: structuredClone(creatorMock.contentAnalysis),
    audience: structuredClone(creatorMock.audience),
    digitalTwin: structuredClone(creatorMock.digitalTwin),
    creatorServices: structuredClone(creatorMock.services).map((s) =>
      s.type === 'message' ? { ...s, price: MESSAGE_COST_CREDITS } : s,
    ),
    creatorRequests,
    creatorCollaborations,
    creatorLicenses,
    creatorRestrictions: structuredClone(creatorMock.restrictions),
    creatorHistory: structuredClone(creatorMock.creatives).map((cr) =>
      cr.brand === 'Brand Demo Skincare' ? { ...cr, brand: brandName } : cr,
    ),
    creatorEarnings: {
      ...structuredClone(creatorMock.earnings),
      commissionRate: PLATFORM_COMMISSION_RATE,
      transactions: creatorMock.earnings.transactions.map((tx) => ({
        ...tx,
        description: tx.description.replace('Brand Demo Skincare', brandName),
      })),
    },
    creatorSettings: structuredClone(creatorMock.settings),

    creatives: initialCreatives,
    conversations: initialConversations,
    messages: initialMessages,
    notifications: initialNotifications,
    contactInquiries: [],
  };
}

function loadInitialState(): DemoStoreState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    if (!USE_MOCK) {
      window.localStorage.removeItem(STORAGE_KEY);
      return createInitialState();
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<DemoStoreState>;
    const fresh = createInitialState();
    return {
      ...fresh,
      ...parsed,
      company: { ...fresh.company, ...(parsed.company ?? {}) },
      creatorProfile: { ...fresh.creatorProfile, ...(parsed.creatorProfile ?? {}) },
      creditsData: { ...fresh.creditsData, ...(parsed.creditsData ?? {}) },
      creatorEarnings: { ...fresh.creatorEarnings, ...(parsed.creatorEarnings ?? {}) },
      creatorRestrictions: { ...fresh.creatorRestrictions, ...(parsed.creatorRestrictions ?? {}) },
      creatorSettings: { ...fresh.creatorSettings, ...(parsed.creatorSettings ?? {}) },
    };
  } catch {
    return createInitialState();
  }
}

let state: DemoStoreState = loadInitialState();
const listeners = new Set<() => void>();

function commit(next: DemoStoreState) {
  state = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors in private browsing
    }
  }
  listeners.forEach((fn) => fn());
}

function nowIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

function nowIsoDateTime() {
  return new Date().toISOString().slice(0, 16);
}

function addNotification(
  list: AppNotification[],
  n: Omit<AppNotification, 'id' | 'createdAt' | 'read'>,
): AppNotification[] {
  return [
    {
      ...n,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: nowIsoDateTime(),
      read: false,
    },
    ...list,
  ];
}

function buildAnaPublicCreator(s: DemoStoreState): Creator {
  const categories = s.creatorProfile.categories
    .map((c) => CATEGORY_TO_KEY[c.toLowerCase()])
    .filter((c): c is Category => Boolean(c));
  const blockedCategories = s.creatorRestrictions.categories
    .map(mapRestrictionToProductCategory)
    .filter((c): c is ProductCategory => Boolean(c));

  const connectedPlatforms = s.socialAccounts
    .filter((a) => a.connected)
    .map((a) => ({
      platform: a.platform as PublicPlatform,
      handle: a.handle || s.creatorProfile.handle,
      followers: a.followers,
      engagementRate: a.engagementRate,
      avgViews: a.platform === 'tiktok' || a.platform === 'youtube' ? Math.round(a.followers * (a.engagementRate / 10) * 2.5) : undefined,
    }));

  const classicPrices = s.creatorServices
    .filter((sv) => sv.active && sv.type !== 'message')
    .map((sv) => sv.price);
  const priceFrom = classicPrices.length ? Math.min(...classicPrices) : 2400;
  const acceptsAiLicensing =
    s.digitalTwin.image.status === 'ready' ||
    s.digitalTwin.voice.status === 'ready' ||
    s.creatorServices.some((sv) => sv.type === 'ai_license' && sv.active);

  const city = s.creatorProfile.location.split(',')[0]?.trim() || 'Cluj-Napoca';
  const country = s.creatorProfile.location.split(',')[1]?.trim() || 'România';

  return {
    id: 'inf-1',
    username: s.creatorProfile.handle.replace(/^@/, '') || 'ana.demo',
    displayName: s.creatorProfile.displayName,
    location: { city, country },
    languages: s.creatorProfile.languages,
    categories: categories.length ? categories : ['beauty', 'lifestyle'],
    bio: s.creatorProfile.bio,
    verified: true,
    platforms: connectedPlatforms.length
      ? connectedPlatforms
      : [{ platform: 'instagram', handle: '@ana.demo', followers: 128400, engagementRate: 4.2 }],
    priceFrom,
    acceptsAiLicensing,
    blockedCategories,
    audience: {
      topCountries: s.audience.countries.slice(0, 3).map((c) => ({ country: c.label, share: c.value })),
      topCities: s.audience.cities.slice(0, 3).map((c) => ({ city: c.label, share: c.value })),
      gender: {
        female: s.audience.gender.find((g) => g.label.toLowerCase().includes('femei'))?.value ?? 74,
        male: s.audience.gender.find((g) => g.label.toLowerCase().includes('bărba'))?.value ?? 24,
        other: s.audience.gender.find((g) => g.label.toLowerCase().includes('nespec'))?.value ?? 2,
      },
      ageGroups: s.audience.ageGroups.map((a) => ({ range: a.label, share: a.value })),
      authenticity: s.audience.authenticity,
    },
    ai: {
      contentThemes: s.contentAnalysis.themes.map((t) => t.label.toLowerCase()),
      tone: s.contentAnalysis.tone.map((t) => t.toLowerCase()),
      voiceProfile:
        s.digitalTwin.voice.status !== 'not_started'
          ? 'Voce caldă, ritm natural, claritate ridicată'
          : undefined,
      brandSafety: s.contentAnalysis.brandSafety,
      postsAnalyzed: s.contentAnalysis.analyzedPosts,
    },
    services: s.creatorServices
      .filter((sv) => sv.active && sv.type !== 'message')
      .map((sv) => ({
        id: sv.id,
        title: sv.name,
        description: sv.description,
        type: sv.type === 'ai_license' ? 'ai-license' : 'classic',
        priceFrom: sv.price,
        deliveryDays: sv.deliveryDays,
      })),
    portfolio: s.creatorHistory
      .filter((h) => h.status === 'published' || h.status === 'approved')
      .slice(0, 3)
      .map((h) => ({
        id: h.id,
        title: h.product,
        brand: h.brand,
        platform: (h.channel.toLowerCase().includes('tiktok')
          ? 'tiktok'
          : h.channel.toLowerCase().includes('youtube')
            ? 'youtube'
            : 'instagram') as PublicPlatform,
        aiGenerated: h.type === 'ai_ad',
        metric: h.impressions ? `${Math.round(h.impressions / 1000)}K afișări` : 'Aprobat',
      })),
    responseTimeHours: 3,
    completedCollaborations: 24,
    rating: 4.9,
    joinedAt: '2025-01-15T10:00:00.000Z',
    tags: [...s.contentAnalysis.themes.map((t) => t.label.toLowerCase()), 'skincare', 'ten sensibil', 'lifestyle'],
  };
}

function brandSeedToPublicCreator(b: B.BrandInfluencer): Creator {
  const username = b.handle.replace(/^@/, '');
  const categories = b.categories
    .map((c) => CATEGORY_TO_KEY[c.toLowerCase()])
    .filter((c): c is Category => Boolean(c));
  const blockedCategories = b.blockedCategories
    .map(mapRestrictionToProductCategory)
    .filter((c): c is ProductCategory => Boolean(c));
  return {
    id: b.id,
    username,
    displayName: b.name,
    location: { city: b.location, country: 'România' },
    languages: ['Română', 'Engleză'],
    categories: categories.length ? categories : ['lifestyle'],
    bio: b.bio,
    verified: b.verified,
    platforms: b.platforms.map((p, idx) => ({
      platform: p as PublicPlatform,
      handle: b.handle,
      followers: Math.round(b.followers / (idx === 0 ? 1.4 : 2.8)),
      engagementRate: b.engagementRate,
      avgViews: p === 'tiktok' || p === 'youtube' ? Math.round(b.followers * 0.35) : undefined,
    })),
    priceFrom: b.startingRate,
    acceptsAiLicensing: b.aiLicensingAvailable,
    blockedCategories,
    audience: {
      topCountries: [
        { country: 'România', share: 82 },
        { country: 'Moldova', share: 8 },
      ],
      topCities: [
        { city: b.location, share: 34 },
        { city: b.location === 'București' ? 'Cluj-Napoca' : 'București', share: 22 },
      ],
      gender: b.name.includes('Radu') || b.name.includes('Vlad') ? { female: 38, male: 60, other: 2 } : { female: 80, male: 18, other: 2 },
      ageGroups: [
        { range: '18-24', share: 28 },
        { range: '25-34', share: 44 },
        { range: '35-44', share: 20 },
        { range: '45+', share: 8 },
      ],
      authenticity: 94,
    },
    ai: {
      contentThemes: b.categories.map((c) => c.toLowerCase()),
      tone: b.toneSummary.split(',').map((t) => t.trim().toLowerCase()),
      voiceProfile: b.usesVoice ? b.toneSummary : undefined,
      brandSafety: b.verified ? 95 : 88,
      postsAnalyzed: b.matchConfidence === 'insufficient' ? 18 : 240,
    },
    services: [
      {
        id: `${b.id}-s1`,
        title: 'Material dedicat social media',
        description: 'Video scurt sau carusel conform brief-ului, cu o rundă de revizuire.',
        type: 'classic',
        priceFrom: b.startingRate,
        deliveryDays: 7,
      },
      ...(b.aiLicensingAvailable
        ? [
            {
              id: `${b.id}-s2`,
              title: 'Licență reclamă AI',
              description: 'Reclamă generată cu AI în limitele duratei, canalelor și teritoriului agreate.',
              type: 'ai-license' as const,
              priceFrom: Math.round(b.startingRate * 0.8),
              deliveryDays: 3,
            },
          ]
        : []),
    ],
    portfolio: [
      {
        id: `${b.id}-p1`,
        title: `${b.categories[0] ?? 'Campanie'} — colaborare`,
        brand: 'Lumina Skincare SRL',
        platform: (b.platforms[0] ?? 'instagram') as PublicPlatform,
        aiGenerated: b.aiLicensingAvailable,
        metric: `${b.engagementRate}% engagement`,
      },
    ],
    responseTimeHours: 6,
    completedCollaborations: 16,
    rating: b.verified ? 4.8 : undefined,
    joinedAt: '2025-03-01T10:00:00.000Z',
    tags: [...b.categories.map((c) => c.toLowerCase()), ...b.toneSummary.toLowerCase().split(/[,\s]+/)].filter(Boolean),
  };
}

export const demoStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getSnapshot(): DemoStoreState {
    return state;
  },

  resetDemoData() {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    commit(createInitialState());
  },

  // --- Selectors ---
  getPublicCreators(): Creator[] {
    const ana = buildAnaPublicCreator(state);
    const seen = new Set<string>([ana.username.toLowerCase()]);
    const list: Creator[] = [ana];

    // Adăugăm seed-urile public existente
    for (const c of MOCK_CREATORS) {
      const key = c.username.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(c);
      }
    }

    // Asigurăm și creatorii din Brand mock (ex: radu.wellness, ioana.derma, vlad.daily)
    for (const b of brandMock.influencers) {
      const key = b.handle.replace(/^@/, '').toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(brandSeedToPublicCreator(b));
      }
    }

    return list;
  },

  getBrandInfluencers(): B.BrandInfluencer[] {
    const ana = buildAnaPublicCreator(state);
    const totalAnaFollowers = ana.platforms.reduce((sum, p) => sum + p.followers, 0);
    const avgAnaEng = ana.platforms.length
      ? Number((ana.platforms.reduce((s, p) => s + p.engagementRate, 0) / ana.platforms.length).toFixed(1))
      : 4.5;

    const brandSeeds = brandMock.influencers.map((b) => {
      if (b.id === 'inf-1') {
        return {
          ...b,
          name: ana.displayName,
          handle: `@${ana.username}`,
          location: ana.location.city,
          categories: state.creatorProfile.categories,
          platforms: ana.platforms
            .map((p) => p.platform)
            .filter((p): p is B.Platform => ['instagram', 'tiktok', 'youtube', 'facebook'].includes(p)),
          followers: totalAnaFollowers,
          engagementRate: avgAnaEng,
          startingRate: ana.priceFrom,
          messageCostCredits: state.creatorProfile.messagePriceCredits || MESSAGE_COST_CREDITS,
          aiLicensingAvailable: ana.acceptsAiLicensing,
          usesImage: state.digitalTwin.image.status === 'ready',
          usesVoice: state.digitalTwin.voice.status !== 'not_started',
          bio: ana.bio,
          favorite: Boolean(state.favorites[b.id] ?? b.favorite),
          blockedCategories: state.creatorRestrictions.categories,
        };
      }
      return {
        ...b,
        favorite: Boolean(state.favorites[b.id] ?? b.favorite),
      };
    });

    const existingHandles = new Set(brandSeeds.map((b) => b.handle.replace(/^@/, '').toLowerCase()));
    const extraFromPublic: B.BrandInfluencer[] = MOCK_CREATORS.filter(
      (c) => !existingHandles.has(c.username.toLowerCase()),
    ).map((c, idx) => {
      const followers = c.platforms.reduce((s, p) => s + p.followers, 0);
      const eng = c.platforms.length
        ? Number((c.platforms.reduce((s, p) => s + p.engagementRate, 0) / c.platforms.length).toFixed(1))
        : 4.0;
      const supportedPlatforms = c.platforms
        .map((p) => p.platform)
        .filter((p): p is B.Platform => ['instagram', 'tiktok', 'youtube', 'facebook'].includes(p));
      return {
        id: c.id,
        name: c.displayName,
        handle: `@${c.username}`,
        location: c.location.city,
        categories: c.categories.map((cat) => cat.charAt(0).toUpperCase() + cat.slice(1)),
        platforms: supportedPlatforms.length ? supportedPlatforms : ['instagram'],
        followers,
        engagementRate: eng,
        startingRate: c.priceFrom,
        messageCostCredits: MESSAGE_COST_CREDITS,
        aiLicensingAvailable: c.acceptsAiLicensing,
        usesImage: c.acceptsAiLicensing,
        usesVoice: Boolean(c.ai.voiceProfile),
        verified: c.verified,
        favorite: Boolean(state.favorites[c.id]),
        bio: c.bio,
        matchScore: c.ai.postsAnalyzed >= 50 ? 74 + ((idx * 5) % 18) : undefined,
        matchConfidence: c.ai.postsAnalyzed >= 50 ? 'medium' : 'insufficient',
        matchReasons:
          c.ai.postsAnalyzed >= 50
            ? [
                `Teme principale: ${c.ai.contentThemes.slice(0, 3).join(', ')}`,
                `${c.audience.authenticity}% audiență estimată ca autentică`,
              ]
            : ['Date insuficiente pentru un scor AI fiabil'],
        audienceSummary: `${c.audience.gender.female}% femei · ${c.location.city}, ${c.location.country}`,
        toneSummary: c.ai.tone.join(', '),
        blockedCategories: c.blockedCategories,
      };
    });

    return [...brandSeeds, ...extraFromPublic];
  },

  getBrandCreatives(): B.BrandCreative[] {
    return state.creatives.filter((c) => !c.brandName || c.brandName === state.company.name || c.brandName === brandMock.company.name);
  },

  getCreatorApprovals(): C.Approval[] {
    return state.creatives
      .filter(
        (c) =>
          c.status === 'pending_approval' &&
          (c.creatorHandle.toLowerCase() === state.creatorProfile.handle.toLowerCase() || c.creatorId === 'inf-1'),
      )
      .map((c) => ({
        id: c.id,
        brand: c.brandName || state.company.name,
        product: c.productName,
        licenseId: c.creatorId === 'inf-1' ? 'lic-1' : 'l1',
        format: c.format,
        channel: c.channel,
        script: c.script,
        caption: c.caption,
        usesImage: c.usesImage,
        usesVoice: c.usesVoice,
        submittedAt: c.submittedAt || c.createdAt,
        expiresAt: c.expiresAt || '2026-12-30',
        duration: c.duration,
      }));
  },

  getBrandConversations(): B.BrandConversation[] {
    return state.conversations
      .filter((c) => c.brandName === state.company.name || c.brandName === brandMock.company.name)
      .map((c) => ({
        id: c.id,
        creatorId: c.creatorId,
        creatorName: c.creatorName,
        creatorHandle: c.creatorHandle,
        topic: c.topic,
        creditsPaid: c.creditsPaid,
        unread: c.brandUnread,
        lastMessage: c.lastMessage,
        updatedAt: c.updatedAt,
      }));
  },

  getCreatorConversations(): C.Conversation[] {
    return state.conversations
      .filter((c) => c.creatorHandle.toLowerCase() === state.creatorProfile.handle.toLowerCase() || c.creatorId === 'inf-1')
      .map((c) => ({
        id: c.id,
        brand: c.brandName,
        contact: c.brandContact,
        lastMessage: c.lastMessage,
        updatedAt: c.updatedAt,
        unread: c.creatorUnread,
        creditsPaid: c.creditsPaid,
      }));
  },

  getBrandBadges(): Record<string, number> {
    const brandConvs = this.getBrandConversations();
    const pendingCreatives = this.getBrandCreatives().filter((c) => c.status === 'pending_approval').length;
    const activeCampaigns = state.campaigns.filter((c) => c.status === 'active').length;
    const unreadMessages = brandConvs.reduce((s, c) => s + c.unread, 0);
    const unreadNotifications = state.notifications.filter((n) => n.audience === 'brand' && !n.read).length;
    return {
      campaigns: activeCampaigns,
      creatives: pendingCreatives,
      messages: unreadMessages,
      notifications: unreadNotifications,
    };
  },

  getCreatorBadges(): Record<string, number> {
    const approvals = this.getCreatorApprovals().length;
    const requests = state.creatorRequests.filter((r) => r.status === 'new').length;
    const unreadMessages = this.getCreatorConversations().reduce((s, c) => s + c.unread, 0);
    const unreadNotifications = state.notifications.filter((n) => n.audience === 'creator' && !n.read).length;
    return {
      approvals,
      requests,
      messages: unreadMessages,
      notifications: unreadNotifications,
    };
  },

  getBrandDashboard(): B.BrandDashboardSummary {
    const activeCampaignsList = state.campaigns.filter((c) => c.status === 'active');
    const brandCreatives = this.getBrandCreatives();
    const pendingApprovals = brandCreatives.filter((c) => c.status === 'pending_approval').length;
    const activeLicenses = state.brandLicenses.filter((l) => l.status === 'active' || l.status === 'expiring_soon').length;
    const activeCollaborations = state.brandCollaborations.filter(
      (c) => c.status === 'in_progress' || c.status === 'in_review',
    ).length;
    const unreadMsg = this.getBrandConversations().reduce((s, c) => s + c.unread, 0);

    const tasks: B.BrandDashboardSummary['tasks'] = [];
    if (pendingApprovals > 0) {
      tasks.push({
        id: 'tb-1',
        title: `${pendingApprovals} ${pendingApprovals === 1 ? 'reclamă AI așteaptă' : 'reclame AI așteaptă'} aprobarea creatorilor`,
        kind: 'approval',
        to: '/brand/creatives',
      });
    }
    const reviewCollabs = state.brandCollaborations.filter((c) => c.status === 'in_review').length;
    if (reviewCollabs > 0) {
      tasks.push({
        id: 'tb-2',
        title: `${reviewCollabs} ${reviewCollabs === 1 ? 'livrabil de verificat' : 'livrabile de verificat'} în colaborări`,
        kind: 'campaign',
        to: '/brand/collaborations',
      });
    }
    if (unreadMsg > 0) {
      tasks.push({
        id: 'tb-3',
        title: `${unreadMsg} ${unreadMsg === 1 ? 'mesaj necitit' : 'mesaje necitite'} de la creatori`,
        kind: 'message',
        to: '/brand/messages',
      });
    }
    const expiringLic = state.brandLicenses.filter((l) => l.status === 'expiring_soon').length;
    if (expiringLic > 0) {
      tasks.push({
        id: 'tb-4',
        title: `${expiringLic} ${expiringLic === 1 ? 'licență expiră' : 'licențe expiră'} curând`,
        kind: 'license',
        to: '/brand/licenses',
      });
    }

    return {
      ...brandMock.dashboard,
      creditsBalance: state.creditsData.balance,
      activeCampaigns: activeCampaignsList.length,
      pendingApprovals,
      activeLicenses,
      activeCollaborations,
      tasks,
      topCampaigns: state.campaigns.slice(0, 3).map((c) => ({
        id: c.id,
        name: c.name,
        status: c.status,
        spent: c.spent,
        budget: c.budget,
        creatorsCount: c.creators.length,
      })),
    };
  },

  getCreatorDashboard(): C.DashboardSummary {
    const pendingApprovals = this.getCreatorApprovals().length;
    const newRequests = state.creatorRequests.filter((r) => r.status === 'new').length;
    const unreadMessages = this.getCreatorConversations().reduce((s, c) => s + c.unread, 0);
    const activeLicenses = state.creatorLicenses.filter((l) => l.status === 'active').length;
    const expiredSocial = state.socialAccounts.find((a) => a.status === 'expired');

    const tasks: C.DashboardSummary['tasks'] = [];
    if (pendingApprovals > 0) {
      tasks.push({
        id: 'tc-1',
        title: `${pendingApprovals} ${pendingApprovals === 1 ? 'reclamă AI așteaptă' : 'reclame AI așteaptă'} aprobarea ta`,
        to: '/creator/approvals',
        kind: 'approval',
      });
    }
    if (newRequests > 0) {
      tasks.push({
        id: 'tc-2',
        title: `${newRequests} ${newRequests === 1 ? 'cerere nouă' : 'cereri noi'} de colaborare`,
        to: '/creator/requests',
        kind: 'request',
      });
    }
    if (expiredSocial) {
      tasks.push({
        id: 'tc-3',
        title: `Reconectează contul ${expiredSocial.platform} (token expirat)`,
        to: '/creator/social-accounts',
        kind: 'account',
      });
    }
    if (unreadMessages > 0) {
      tasks.push({
        id: 'tc-4',
        title: `${unreadMessages} ${unreadMessages === 1 ? 'mesaj necitit' : 'mesaje necitite'} de la branduri`,
        to: '/creator/messages',
        kind: 'message',
      });
    }

    return {
      ...creatorMock.dashboard,
      available: state.creatorEarnings.available,
      pending: state.creatorEarnings.pending,
      pendingApprovals,
      newRequests,
      unreadMessages,
      activeLicenses,
      tasks,
    };
  },

  // --- Brand Mutations ---
  completeBrandOnboarding(data: {
    companyName?: string;
    industry?: string;
    website?: string;
    cui?: string;
    targetAudience?: string;
  }) {
    commit({
      ...state,
      company: {
        ...state.company,
        name: data.companyName?.trim() || state.company.name,
        industry: data.industry || state.company.industry,
        website: data.website || state.company.website,
        cui: data.cui || state.company.cui,
        targetAudience: data.targetAudience || state.company.targetAudience,
      },
    });
  },

  toggleFavorite(id: string): boolean {
    const current = Boolean(state.favorites[id] ?? brandMock.influencers.find((i) => i.id === id)?.favorite);
    const nextVal = !current;
    commit({
      ...state,
      favorites: { ...state.favorites, [id]: nextVal },
    });
    return nextVal;
  },

  saveProduct(p: B.BrandProduct): B.BrandProduct {
    const exists = state.products.some((x) => x.id === p.id);
    const products = exists ? state.products.map((x) => (x.id === p.id ? p : x)) : [p, ...state.products];
    commit({ ...state, products });
    return p;
  },

  deleteProduct(id: string) {
    commit({ ...state, products: state.products.filter((x) => x.id !== id) });
  },

  createCampaign(c: Omit<B.BrandCampaign, 'id' | 'spent' | 'metrics'>): B.BrandCampaign {
    const created: B.BrandCampaign = {
      ...c,
      id: `cmp-${Date.now()}`,
      spent: 0,
      metrics: { impressions: 0, clicks: 0, ctr: 0, conversions: 0 },
    };

    let creatorRequests = state.creatorRequests;
    let notifications = state.notifications;

    const invitesAna = c.creators.some(
      (cr) => cr.id === 'inf-1' || cr.handle.toLowerCase() === state.creatorProfile.handle.toLowerCase(),
    );

    if (invitesAna && c.status === 'active') {
      const anaFee =
        c.creators.find((cr) => cr.id === 'inf-1' || cr.handle.toLowerCase() === state.creatorProfile.handle.toLowerCase())?.fee ??
        2400;
      const newReq: LinkedCreatorRequest = {
        id: `req-${Date.now()}`,
        brand: state.company.name,
        product: c.productName,
        type: c.type === 'ai_ads' ? 'ai_ad' : 'classic',
        budget: anaFee,
        deliverables: c.deliverables.join(', ') || 'Conform brief campanie',
        deadline: c.endDate,
        message: c.brief,
        receivedAt: nowIsoDate(),
        status: 'new',
        category: state.company.industry.split('&')[0]?.trim() || 'Beauty',
      };
      creatorRequests = [newReq, ...creatorRequests];
      notifications = addNotification(notifications, {
        audience: 'creator',
        title: `Invitație nouă în campanie: ${created.name}`,
        body: `${state.company.name} te-a invitat pentru ${c.productName} (buget ${anaFee} RON).`,
        kind: 'request',
        to: '/creator/requests',
      });
    }

    commit({
      ...state,
      campaigns: [created, ...state.campaigns],
      creatorRequests,
      notifications,
    });
    return created;
  },

  updateCampaignStatus(id: string, status: B.CampaignStatus) {
    commit({
      ...state,
      campaigns: state.campaigns.map((c) => (c.id === id ? { ...c, status } : c)),
    });
  },

  generateCreative(input: Omit<B.BrandCreative, 'id' | 'status' | 'createdAt' | 'updatedAt'>): B.BrandCreative {
    if (state.creditsData.balance < input.creditsUsed) {
      throw new Error(`Sold insuficient de credite (ai ${state.creditsData.balance} cr., necesar ${input.creditsUsed} cr.).`);
    }
    const today = nowIsoDate();
    const created: UnifiedCreative = {
      ...input,
      brandName: state.company.name,
      id: `cr-${Date.now()}`,
      status: 'pending_approval',
      createdAt: today,
      updatedAt: today,
      submittedAt: today,
      expiresAt: new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10),
    };

    const nextBalance = state.creditsData.balance - input.creditsUsed;
    const creditsData: B.BrandCreditsData = {
      ...state.creditsData,
      balance: nextBalance,
      usedThisMonth: state.creditsData.usedThisMonth + input.creditsUsed,
      ledger: [
        {
          id: `cl-${Date.now()}`,
          date: today,
          description: `Generare reclamă AI — ${input.creatorName} (${input.productName})`,
          kind: 'ai_generation',
          delta: -input.creditsUsed,
          balanceAfter: nextBalance,
        },
        ...state.creditsData.ledger,
      ],
    };

    const brandLicenses = state.brandLicenses.map((l) =>
      l.creatorId === input.creatorId && (l.status === 'active' || l.status === 'expiring_soon')
        ? { ...l, adsGenerated: l.adsGenerated + 1 }
        : l,
    );

    let notifications = state.notifications;
    if (input.creatorHandle.toLowerCase() === state.creatorProfile.handle.toLowerCase() || input.creatorId === 'inf-1') {
      notifications = addNotification(notifications, {
        audience: 'creator',
        title: 'Reclamă AI nouă spre aprobare',
        body: `${state.company.name} a generat o reclamă (${input.format}) pentru ${input.productName}.`,
        kind: 'approval',
        to: '/creator/approvals',
      });
    }

    commit({
      ...state,
      creatives: [created, ...state.creatives],
      creditsData,
      brandLicenses,
      notifications,
    });
    return created;
  },

  publishCreative(id: string) {
    const today = nowIsoDate();
    const target = state.creatives.find((c) => c.id === id);
    const creatives = state.creatives.map((c) =>
      c.id === id ? { ...c, status: 'published' as const, updatedAt: today } : c,
    );
    const creatorHistory = state.creatorHistory.map((h) =>
      h.id === id ? { ...h, status: 'published' as const, date: today, impressions: h.impressions ?? 12400 } : h,
    );
    let notifications = state.notifications;
    if (target && (target.creatorHandle.toLowerCase() === state.creatorProfile.handle.toLowerCase() || target.creatorId === 'inf-1')) {
      notifications = addNotification(notifications, {
        audience: 'creator',
        title: 'Reclamă AI publicată',
        body: `${state.company.name} a publicat reclama aprobată pentru ${target.productName}.`,
        kind: 'approval',
        to: '/creator/creatives',
      });
    }
    commit({ ...state, creatives, creatorHistory, notifications });
  },

  createCollaborationOffer(input: {
    creatorId: string;
    creatorName: string;
    creatorHandle: string;
    campaignId: string;
    campaignName: string;
    service: string;
    platform: B.Platform;
    fee: number;
    deadline: string;
    brief: string;
  }): B.BrandCollaboration {
    const today = nowIsoDate();
    const created: B.BrandCollaboration = {
      id: `col-${Date.now()}`,
      campaignId: input.campaignId,
      campaignName: input.campaignName,
      creatorId: input.creatorId,
      creatorName: input.creatorName,
      creatorHandle: input.creatorHandle,
      service: input.service,
      platform: input.platform,
      fee: input.fee,
      deadline: input.deadline,
      status: 'invited',
      brief: input.brief,
      deliverables: [
        { label: 'Acceptare brief și confirmare', done: false },
        { label: 'Livrare material pentru verificare', done: false },
        { label: 'Publicare finală', done: false },
      ],
      updatedAt: today,
    };

    let creatorRequests = state.creatorRequests;
    let notifications = state.notifications;
    if (input.creatorHandle.toLowerCase() === state.creatorProfile.handle.toLowerCase() || input.creatorId === 'inf-1') {
      creatorRequests = [
        {
          id: `req-${Date.now()}`,
          brandCollabId: created.id,
          brand: state.company.name,
          product: input.campaignName,
          type: 'classic',
          budget: input.fee,
          deliverables: input.service,
          deadline: input.deadline,
          message: input.brief,
          receivedAt: today,
          status: 'new',
          category: 'Beauty',
        },
        ...creatorRequests,
      ];
      notifications = addNotification(notifications, {
        audience: 'creator',
        title: `Cerere de colaborare de la ${state.company.name}`,
        body: `${input.service} · Buget propus: ${input.fee} RON.`,
        kind: 'request',
        to: '/creator/requests',
      });
    }

    commit({
      ...state,
      brandCollaborations: [created, ...state.brandCollaborations],
      creatorRequests,
      notifications,
    });
    return created;
  },

  updateCollaboration(id: string, patch: Partial<B.BrandCollaboration>) {
    const today = nowIsoDate();
    const existing = state.brandCollaborations.find((c) => c.id === id);
    const brandCollaborations = state.brandCollaborations.map((c) =>
      c.id === id ? { ...c, ...patch, updatedAt: today } : c,
    );

    let creatorCollaborations = state.creatorCollaborations;
    let creatorEarnings = state.creatorEarnings;
    let notifications = state.notifications;

    if (patch.status === 'completed' && existing) {
      const linkedIdx = creatorCollaborations.findIndex(
        (cc) => cc.brandCollabId === id || (cc.brand === state.company.name && existing.creatorId === 'inf-1'),
      );
      if (linkedIdx !== -1) {
        creatorCollaborations = creatorCollaborations.map((cc, idx) =>
          idx === linkedIdx ? { ...cc, stage: 'paid', progress: 100 } : cc,
        );
      }
      if (existing.creatorId === 'inf-1' || existing.creatorHandle.toLowerCase() === state.creatorProfile.handle.toLowerCase()) {
        const net = Math.round(existing.fee * (1 - PLATFORM_COMMISSION_RATE / 100));
        creatorEarnings = {
          ...creatorEarnings,
          available: creatorEarnings.available + net,
          lifetime: creatorEarnings.lifetime + net,
          transactions: [
            {
              id: `tx-${Date.now()}`,
              date: today,
              description: `Colaborare aprobată · ${state.company.name} (net după ${PLATFORM_COMMISSION_RATE}%)`,
              type: 'collaboration',
              amount: net,
              status: 'completed',
            },
            ...creatorEarnings.transactions,
          ],
        };
        notifications = addNotification(notifications, {
          audience: 'creator',
          title: 'Plată eliberată din escrow',
          body: `${state.company.name} a aprobat livrabilele. Ai primit ${net} RON în soldul disponibil.`,
          kind: 'payment',
          to: '/creator/earnings',
        });
      }
    }

    commit({
      ...state,
      brandCollaborations,
      creatorCollaborations,
      creatorEarnings,
      notifications,
    });
  },

  requestLicense(input: {
    creatorId: string;
    creatorName: string;
    creatorHandle: string;
    productName: string;
    usesImage: boolean;
    usesVoice: boolean;
    channels: string[];
    territory: string;
    startDate: string;
    endDate: string;
    fee: number;
  }): B.BrandLicense {
    const newId = `lic-${Date.now()}`;
    const created: B.BrandLicense = {
      id: newId,
      creatorId: input.creatorId,
      creatorName: input.creatorName,
      creatorHandle: input.creatorHandle,
      productName: input.productName,
      usesImage: input.usesImage,
      usesVoice: input.usesVoice,
      channels: input.channels,
      territory: input.territory,
      startDate: input.startDate,
      endDate: input.endDate,
      fee: input.fee,
      status: 'pending_consent',
      restrictions: ['Așteaptă semnarea consimțământului explicit al creatorului', 'Etichetă „Generat cu AI” obligatorie'],
      adsGenerated: 0,
      maxAds: 6,
    };

    let creatorLicenses = state.creatorLicenses;
    let notifications = state.notifications;

    if (input.creatorHandle.toLowerCase() === state.creatorProfile.handle.toLowerCase() || input.creatorId === 'inf-1') {
      const assets: Array<'image' | 'voice'> = [];
      if (input.usesImage) assets.push('image');
      if (input.usesVoice) assets.push('voice');
      creatorLicenses = [
        {
          id: `cl-${Date.now()}`,
          brandLicenseId: newId,
          brand: state.company.name,
          product: input.productName,
          assets: assets.length ? assets : ['image'],
          channels: input.channels,
          territory: input.territory.split(',').map((t) => t.trim()).filter(Boolean),
          startDate: input.startDate,
          endDate: input.endDate,
          fee: input.fee,
          status: 'pending_consent',
          adsGenerated: 0,
        },
        ...creatorLicenses,
      ];
      notifications = addNotification(notifications, {
        audience: 'creator',
        title: `Cerere nouă de licență AI de la ${state.company.name}`,
        body: `Produs: ${input.productName}. Necesită semnarea consimțământului tău explicit.`,
        kind: 'license',
        to: '/creator/licenses',
      });
    }

    commit({
      ...state,
      brandLicenses: [created, ...state.brandLicenses],
      creatorLicenses,
      notifications,
    });
    return created;
  },

  renewLicense(id: string) {
    const target = state.brandLicenses.find((l) => l.id === id);
    const brandLicenses = state.brandLicenses.map((l) =>
      l.id === id ? { ...l, status: 'pending_consent' as const } : l,
    );
    const creatorLicenses = state.creatorLicenses.map((cl) =>
      cl.brandLicenseId === id || cl.id === id ? { ...cl, status: 'pending_consent' as const } : cl,
    );
    let notifications = state.notifications;
    if (target && (target.creatorId === 'inf-1' || target.creatorHandle.toLowerCase() === state.creatorProfile.handle.toLowerCase())) {
      notifications = addNotification(notifications, {
        audience: 'creator',
        title: `Solicitare prelungire licență AI`,
        body: `${state.company.name} solicită prelungirea licenței pentru ${target.productName}.`,
        kind: 'license',
        to: '/creator/licenses',
      });
    }
    commit({ ...state, brandLicenses, creatorLicenses, notifications });
  },

  rerunMatching(_productId: string, _brief: string): B.BrandCreditsData {
    if (state.creditsData.balance < AI_MATCHING_COST_CREDITS) {
      throw new Error(`Sold insuficient pentru re-analiză AI (${AI_MATCHING_COST_CREDITS} cr. necesare).`);
    }
    const today = nowIsoDate();
    const nextBalance = state.creditsData.balance - AI_MATCHING_COST_CREDITS;
    const creditsData: B.BrandCreditsData = {
      ...state.creditsData,
      balance: nextBalance,
      usedThisMonth: state.creditsData.usedThisMonth + AI_MATCHING_COST_CREDITS,
      ledger: [
        {
          id: `cl-${Date.now()}`,
          date: today,
          description: 'Re-analiză AI Matching pe brief campanie',
          kind: 'matching',
          delta: -AI_MATCHING_COST_CREDITS,
          balanceAfter: nextBalance,
        },
        ...state.creditsData.ledger,
      ],
    };
    commit({ ...state, creditsData });
    return creditsData;
  },

  buyCredits(packId: string): B.BrandCreditsData {
    const pack = state.creditsData.packs.find((p) => p.id === packId);
    const total = pack ? pack.credits + pack.bonus : 50;
    const price = pack ? pack.priceRon : 249;
    const today = nowIsoDate();
    const nextBalance = state.creditsData.balance + total;
    const creditsData: B.BrandCreditsData = {
      ...state.creditsData,
      balance: nextBalance,
      ledger: [
        {
          id: `cl-${Date.now()}`,
          date: today,
          description: `Achiziție pachet ${pack?.name ?? 'Credite'} (${total} credite)`,
          kind: 'purchase',
          delta: total,
          balanceAfter: nextBalance,
        },
        ...state.creditsData.ledger,
      ],
    };
    const invoices: B.BrandInvoice[] = [
      {
        id: `inv-${Date.now()}`,
        number: `FAC-2026-0${Math.floor(160 + Math.random() * 800)}`,
        date: today,
        description: `Pachet credite ${pack?.name ?? ''} (${total} credite)`,
        category: 'Credite',
        amountRon: price,
        vatRon: Math.round(price * 0.19),
        status: 'paid',
        paymentMethod: 'Card firmă •••• 4821',
      },
      ...state.invoices,
    ];
    commit({ ...state, creditsData, invoices });
    return creditsData;
  },

  saveCompany(c: B.BrandCompany): B.BrandCompany {
    commit({ ...state, company: c });
    return c;
  },

  // --- Messaging (shared Brand <-> Creator) ---
  startOrOpenConversation(input: {
    creatorHandle: string;
    topic?: string;
    initialMessage?: string;
  }): { conversation: B.BrandConversation; created: boolean } {
    const cleanHandle = input.creatorHandle.startsWith('@') ? input.creatorHandle : `@${input.creatorHandle}`;
    const existing = state.conversations.find(
      (c) =>
        (c.brandName === state.company.name || c.brandName === brandMock.company.name) &&
        c.creatorHandle.toLowerCase() === cleanHandle.toLowerCase(),
    );

    if (existing) {
      if (input.initialMessage?.trim()) {
        this.sendBrandMessage(existing.id, input.initialMessage.trim());
      }
      const updated = this.getBrandConversations().find((c) => c.id === existing.id)!;
      return { conversation: updated, created: false };
    }

    const influencer = this.getBrandInfluencers().find(
      (i) => i.handle.toLowerCase() === cleanHandle.toLowerCase(),
    );
    const cost = influencer?.messageCostCredits ?? MESSAGE_COST_CREDITS;
    if (state.creditsData.balance < cost) {
      throw new Error(`Sold insuficient de credite (necesar ${cost} cr., disponibil ${state.creditsData.balance} cr.).`);
    }

    const today = nowIsoDate();
    const nowDt = nowIsoDateTime();
    const convId = `bconv-${Date.now()}`;
    const creatorName = influencer?.name ?? cleanHandle.replace('@', '');
    const creatorId = influencer?.id ?? cleanHandle.replace('@', '');
    const text = input.initialMessage?.trim() || `Bună, ${creatorName}! Am dori să discutăm despre o colaborare cu ${state.company.name}.`;

    const newConv: UnifiedConversation = {
      id: convId,
      brandName: state.company.name,
      brandContact: `${state.company.contactName.split(' ')[0] || 'Andrei'}, Marketing`,
      creatorId,
      creatorName,
      creatorHandle: cleanHandle,
      topic: input.topic?.trim() || `Propunere colaborare — ${state.company.name}`,
      creditsPaid: cost,
      brandUnread: 0,
      creatorUnread: 1,
      lastMessage: text,
      updatedAt: nowDt,
    };

    const newMsg: UnifiedMessage = {
      id: `bm-${Date.now()}`,
      conversationId: convId,
      from: 'brand',
      text,
      at: nowDt,
    };

    const nextBalance = state.creditsData.balance - cost;
    const creditsData: B.BrandCreditsData = {
      ...state.creditsData,
      balance: nextBalance,
      usedThisMonth: state.creditsData.usedThisMonth + cost,
      ledger: [
        {
          id: `cl-${Date.now()}`,
          date: today,
          description: `Inițiere conversație — ${creatorName}`,
          kind: 'message',
          delta: -cost,
          balanceAfter: nextBalance,
        },
        ...state.creditsData.ledger,
      ],
    };

    let notifications = state.notifications;
    let creatorEarnings = state.creatorEarnings;
    if (cleanHandle.toLowerCase() === state.creatorProfile.handle.toLowerCase() || creatorId === 'inf-1') {
      const creatorShareRon = Math.round(cost * 5 * (1 - PLATFORM_COMMISSION_RATE / 100));
      creatorEarnings = {
        ...creatorEarnings,
        available: creatorEarnings.available + creatorShareRon,
        lifetime: creatorEarnings.lifetime + creatorShareRon,
        transactions: [
          {
            id: `tx-${Date.now()}`,
            date: today,
            description: `Conversație plătită · ${state.company.name} (${cost} cr.)`,
            type: 'message',
            amount: creatorShareRon,
            status: 'completed',
          },
          ...creatorEarnings.transactions,
        ],
      };
      notifications = addNotification(notifications, {
        audience: 'creator',
        title: `Mesaj nou de la ${state.company.name}`,
        body: `${text.slice(0, 90)}${text.length > 90 ? '…' : ''}`,
        kind: 'message',
        to: `/creator/messages?brand=${encodeURIComponent(state.company.name)}`,
      });
    }

    commit({
      ...state,
      conversations: [newConv, ...state.conversations],
      messages: [...state.messages, newMsg],
      creditsData,
      creatorEarnings,
      notifications,
    });

    const createdBrandConv = this.getBrandConversations().find((c) => c.id === convId)!;
    return { conversation: createdBrandConv, created: true };
  },

  sendBrandMessage(conversationId: string, text: string): B.BrandMessage {
    const nowDt = nowIsoDateTime();
    const conv = state.conversations.find((c) => c.id === conversationId);
    const msg: UnifiedMessage = {
      id: `bm-${Date.now()}`,
      conversationId,
      from: 'brand',
      text,
      at: nowDt,
    };

    const conversations = state.conversations.map((c) =>
      c.id === conversationId
        ? { ...c, lastMessage: text, updatedAt: nowDt, creatorUnread: c.creatorUnread + 1 }
        : c,
    );

    let notifications = state.notifications;
    if (conv && (conv.creatorHandle.toLowerCase() === state.creatorProfile.handle.toLowerCase() || conv.creatorId === 'inf-1')) {
      notifications = addNotification(notifications, {
        audience: 'creator',
        title: `Mesaj nou de la ${conv.brandName}`,
        body: text.slice(0, 100),
        kind: 'message',
        to: `/creator/messages?brand=${encodeURIComponent(conv.brandName)}`,
      });
    }

    commit({
      ...state,
      conversations,
      messages: [...state.messages, msg],
      notifications,
    });
    return msg;
  },

  sendCreatorMessage(conversationId: string, text: string): C.Message {
    const nowDt = nowIsoDateTime();
    const conv = state.conversations.find((c) => c.id === conversationId);
    const msg: UnifiedMessage = {
      id: `cm-${Date.now()}`,
      conversationId,
      from: 'creator',
      text,
      at: nowDt,
    };

    const conversations = state.conversations.map((c) =>
      c.id === conversationId
        ? { ...c, lastMessage: text, updatedAt: nowDt, brandUnread: c.brandUnread + 1 }
        : c,
    );

    let notifications = state.notifications;
    if (conv && (conv.brandName === state.company.name || conv.brandName === brandMock.company.name)) {
      notifications = addNotification(notifications, {
        audience: 'brand',
        title: `Mesaj nou de la ${state.creatorProfile.displayName}`,
        body: text.slice(0, 100),
        kind: 'message',
        to: `/brand/messages?creator=${encodeURIComponent(state.creatorProfile.handle.replace(/^@/, ''))}`,
      });
    }

    commit({
      ...state,
      conversations,
      messages: [...state.messages, msg],
      notifications,
    });
    return msg;
  },

  markBrandConversationRead(conversationId: string) {
    if (!state.conversations.some((c) => c.id === conversationId && c.brandUnread > 0)) return;
    commit({
      ...state,
      conversations: state.conversations.map((c) => (c.id === conversationId ? { ...c, brandUnread: 0 } : c)),
    });
  },

  markCreatorConversationRead(conversationId: string) {
    if (!state.conversations.some((c) => c.id === conversationId && c.creatorUnread > 0)) return;
    commit({
      ...state,
      conversations: state.conversations.map((c) => (c.id === conversationId ? { ...c, creatorUnread: 0 } : c)),
    });
  },

  // --- Creator Mutations ---
  updateCreatorProfile(p: Partial<C.CreatorProfile>): C.CreatorProfile {
    const next: C.CreatorProfile = {
      ...state.creatorProfile,
      ...p,
      publicUrl: p.handle ? `/@${p.handle.replace(/^@/, '')}` : state.creatorProfile.publicUrl,
    };
    commit({ ...state, creatorProfile: next });
    return next;
  },

  completeCreatorOnboarding(data: {
    name?: string;
    handle?: string;
    location?: string;
    bio?: string;
    cats?: string[];
    connected?: C.Platform[];
  }) {
    const handle = data.handle?.trim()
      ? data.handle.startsWith('@')
        ? data.handle.trim()
        : `@${data.handle.trim()}`
      : state.creatorProfile.handle;
    const socialAccounts = state.socialAccounts.map((acc) =>
      data.connected?.includes(acc.platform)
        ? { ...acc, connected: true, status: 'ok' as const, handle, lastSync: nowIsoDate() }
        : acc,
    );
    commit({
      ...state,
      creatorProfile: {
        ...state.creatorProfile,
        displayName: data.name?.trim() || state.creatorProfile.displayName,
        handle,
        publicUrl: `/@${handle.replace(/^@/, '')}`,
        location: data.location?.trim() || state.creatorProfile.location,
        bio: data.bio?.trim() || state.creatorProfile.bio,
        categories: data.cats?.length ? data.cats : state.creatorProfile.categories,
        profileCompletion: 95,
      },
      socialAccounts,
    });
  },

  connectSocial(platform: C.Platform) {
    const today = nowIsoDate();
    const socialAccounts = state.socialAccounts.map((a) =>
      a.platform === platform
        ? {
            ...a,
            connected: true,
            status: 'ok' as const,
            handle: a.handle || state.creatorProfile.handle,
            followers: a.followers || 18400,
            engagementRate: a.engagementRate || 4.1,
            lastSync: today,
          }
        : a,
    );
    commit({ ...state, socialAccounts });
  },

  disconnectSocial(id: string) {
    commit({
      ...state,
      socialAccounts: state.socialAccounts.map((a) =>
        a.id === id ? { ...a, connected: false, status: 'disconnected' as const } : a,
      ),
    });
  },

  rerunContentAnalysis() {
    commit({
      ...state,
      contentAnalysis: {
        ...state.contentAnalysis,
        lastRun: nowIsoDate(),
        analyzedPosts: state.contentAnalysis.analyzedPosts + 6,
      },
    });
  },

  updateDigitalTwin(d: Partial<C.DigitalTwin>): C.DigitalTwin {
    const next = { ...state.digitalTwin, ...d };
    commit({ ...state, digitalTwin: next });
    return next;
  },

  deleteDigitalTwin(asset: 'image' | 'voice') {
    const next: C.DigitalTwin = {
      ...state.digitalTwin,
      [asset]:
        asset === 'image'
          ? { status: 'not_started' as const, samples: 0, requiredSamples: 20 }
          : { status: 'not_started' as const, minutes: 0, requiredMinutes: 10 },
    };
    commit({ ...state, digitalTwin: next });
  },

  saveService(s: C.Service): C.Service {
    const exists = state.creatorServices.some((x) => x.id === s.id);
    const creatorServices = exists
      ? state.creatorServices.map((x) => (x.id === s.id ? s : x))
      : [s, ...state.creatorServices];
    const creatorProfile =
      s.type === 'message'
        ? { ...state.creatorProfile, messagePriceCredits: s.price }
        : state.creatorProfile;
    commit({ ...state, creatorServices, creatorProfile });
    return s;
  },

  respondRequest(id: string, decision: 'accepted' | 'declined', _note?: string) {
    const req = state.creatorRequests.find((r) => r.id === id);
    const creatorRequests = state.creatorRequests.map((r) =>
      r.id === id ? { ...r, status: decision } : r,
    );
    let creatorCollaborations = state.creatorCollaborations;
    let brandCollaborations = state.brandCollaborations;
    let notifications = state.notifications;

    if (req && decision === 'accepted') {
      const collabId = `c-${Date.now()}`;
      creatorCollaborations = [
        {
          id: collabId,
          brandCollabId: req.brandCollabId,
          brand: req.brand,
          title: `${req.product} — ${req.deliverables}`,
          type: req.type,
          amount: req.budget,
          dueDate: req.deadline,
          progress: 25,
          stage: 'production',
        },
        ...creatorCollaborations,
      ];
      if (req.brandCollabId) {
        brandCollaborations = brandCollaborations.map((bc) =>
          bc.id === req.brandCollabId ? { ...bc, status: 'in_progress' as const, updatedAt: nowIsoDate() } : bc,
        );
      }
      if (req.brand === state.company.name || req.brand === brandMock.company.name) {
        notifications = addNotification(notifications, {
          audience: 'brand',
          title: `${state.creatorProfile.displayName} a acceptat colaborarea`,
          body: `Proiectul „${req.product}” (${req.budget} RON) a intrat în producție.`,
          kind: 'campaign',
          to: '/brand/collaborations',
        });
      }
    } else if (req && decision === 'declined' && (req.brand === state.company.name || req.brand === brandMock.company.name)) {
      if (req.brandCollabId) {
        brandCollaborations = brandCollaborations.map((bc) =>
          bc.id === req.brandCollabId ? { ...bc, status: 'cancelled' as const, updatedAt: nowIsoDate() } : bc,
        );
      }
      notifications = addNotification(notifications, {
        audience: 'brand',
        title: `${state.creatorProfile.displayName} a refuzat cererea`,
        body: `Cererea pentru ${req.product} a fost refuzată.`,
        kind: 'campaign',
        to: '/brand/collaborations',
      });
    }

    commit({
      ...state,
      creatorRequests,
      creatorCollaborations,
      brandCollaborations,
      notifications,
    });
  },

  submitCollaborationForReview(id: string) {
    const today = nowIsoDate();
    const target = state.creatorCollaborations.find((c) => c.id === id);
    const creatorCollaborations = state.creatorCollaborations.map((c) =>
      c.id === id ? { ...c, stage: 'review' as const, progress: 85 } : c,
    );
    let brandCollaborations = state.brandCollaborations;
    let notifications = state.notifications;

    if (target && (target.brand === state.company.name || target.brand === brandMock.company.name)) {
      brandCollaborations = brandCollaborations.map((bc) =>
        bc.id === target.brandCollabId || bc.creatorId === 'inf-1'
          ? {
              ...bc,
              status: 'in_review' as const,
              deliverables: bc.deliverables.map((d, idx) => (idx < 2 ? { ...d, done: true } : d)),
              updatedAt: today,
            }
          : bc,
      );
      notifications = addNotification(notifications, {
        audience: 'brand',
        title: `Livrabil trimis la revizie de ${state.creatorProfile.displayName}`,
        body: `Materialul pentru „${target.title}” așteaptă verificarea și aprobarea brandului.`,
        kind: 'campaign',
        to: '/brand/collaborations',
      });
    }

    commit({
      ...state,
      creatorCollaborations,
      brandCollaborations,
      notifications,
    });
  },

  giveLicenseConsent(id: string) {
    const target = state.creatorLicenses.find((l) => l.id === id);
    const creatorLicenses = state.creatorLicenses.map((l) =>
      l.id === id ? { ...l, status: 'active' as const } : l,
    );
    let brandLicenses = state.brandLicenses;
    let notifications = state.notifications;

    if (target) {
      brandLicenses = brandLicenses.map((bl) =>
        bl.id === target.brandLicenseId || bl.id === id
          ? {
              ...bl,
              status: 'active' as const,
              restrictions: ['Etichetă „Generat cu AI” obligatorie', 'Aprobare obligatorie pe fiecare reclamă'],
            }
          : bl,
      );
      if (target.brand === state.company.name || target.brand === brandMock.company.name) {
        notifications = addNotification(notifications, {
          audience: 'brand',
          title: `Licență AI activată de ${state.creatorProfile.displayName}`,
          body: `Poți genera acum reclame AI pentru ${target.product} în AI Studio.`,
          kind: 'license',
          to: `/brand/ai-studio?creator=inf-1`,
        });
      }
    }

    commit({ ...state, creatorLicenses, brandLicenses, notifications });
  },

  revokeLicense(id: string) {
    const target = state.creatorLicenses.find((l) => l.id === id);
    const creatorLicenses = state.creatorLicenses.map((l) =>
      l.id === id ? { ...l, status: 'revoked' as const } : l,
    );
    let brandLicenses = state.brandLicenses;
    let notifications = state.notifications;

    if (target) {
      brandLicenses = brandLicenses.map((bl) =>
        bl.id === target.brandLicenseId || bl.id === id ? { ...bl, status: 'revoked' as const } : bl,
      );
      if (target.brand === state.company.name || target.brand === brandMock.company.name) {
        notifications = addNotification(notifications, {
          audience: 'brand',
          title: `Licență AI revocată de ${state.creatorProfile.displayName}`,
          body: `Licența pentru ${target.product} nu mai permite generarea de reclame noi.`,
          kind: 'license',
          to: '/brand/licenses',
        });
      }
    }

    commit({ ...state, creatorLicenses, brandLicenses, notifications });
  },

  saveRestrictions(r: C.Restrictions): C.Restrictions {
    commit({ ...state, creatorRestrictions: r });
    return r;
  },

  decideApproval(id: string, decision: 'approve' | 'reject', reason?: string) {
    const today = nowIsoDate();
    const target = state.creatives.find((c) => c.id === id);
    const nextStatus: B.CreativeStatus = decision === 'approve' ? 'approved' : 'rejected';

    const creatives = state.creatives.map((c) =>
      c.id === id
        ? {
            ...c,
            status: nextStatus,
            updatedAt: today,
            rejectionReason: decision === 'reject' ? reason : undefined,
          }
        : c,
    );

    const creatorHistory: C.Creative[] = target
      ? [
          {
            id: target.id,
            brand: target.brandName,
            product: target.productName,
            format: target.format,
            channel: target.channel,
            type: 'ai_ad',
            status: decision === 'approve' ? 'approved' : 'rejected',
            date: today,
            reason: decision === 'reject' ? reason : undefined,
          },
          ...state.creatorHistory.filter((h) => h.id !== target.id),
        ]
      : state.creatorHistory;

    let notifications = state.notifications;
    if (target && (target.brandName === state.company.name || target.brandName === brandMock.company.name)) {
      notifications = addNotification(notifications, {
        audience: 'brand',
        title:
          decision === 'approve'
            ? `Reclamă AI aprobată de ${state.creatorProfile.displayName}`
            : `Reclamă AI respinsă de ${state.creatorProfile.displayName}`,
        body:
          decision === 'approve'
            ? `Materialul pentru ${target.productName} este gata de publicare.`
            : `Motiv: ${reason || 'Necesită ajustări în AI Studio.'}`,
        kind: 'approval',
        to: '/brand/creatives',
      });
    }

    commit({
      ...state,
      creatives,
      creatorHistory,
      notifications,
    });
  },

  requestWithdrawal(amount: number) {
    const today = nowIsoDate();
    commit({
      ...state,
      creatorEarnings: {
        ...state.creatorEarnings,
        available: Math.max(0, state.creatorEarnings.available - amount),
        transactions: [
          {
            id: `tx-${Date.now()}`,
            date: today,
            description: 'Retragere în cont bancar',
            type: 'withdrawal',
            amount: -amount,
            status: 'pending',
          },
          ...state.creatorEarnings.transactions,
        ],
      },
    });
  },

  saveCreatorSettings(s: C.AccountSettings): C.AccountSettings {
    commit({ ...state, creatorSettings: s });
    return s;
  },

  // --- Notifications & Contact ---
  getNotifications(audience: 'brand' | 'creator'): AppNotification[] {
    return state.notifications.filter((n) => n.audience === audience);
  },

  markNotificationRead(id: string) {
    commit({
      ...state,
      notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    });
  },

  markAllNotificationsRead(audience: 'brand' | 'creator') {
    commit({
      ...state,
      notifications: state.notifications.map((n) => (n.audience === audience ? { ...n, read: true } : n)),
    });
  },

  submitContactInquiry(input: Omit<ContactInquiry, 'id' | 'createdAt'>): ContactInquiry {
    const item: ContactInquiry = {
      ...input,
      id: `cnt-${Date.now()}`,
      createdAt: nowIsoDateTime(),
    };
    commit({
      ...state,
      contactInquiries: [item, ...state.contactInquiries],
    });
    return item;
  },
};

export function useDemoStore() {
  return useSyncExternalStore(demoStore.subscribe, demoStore.getSnapshot, demoStore.getSnapshot);
}
