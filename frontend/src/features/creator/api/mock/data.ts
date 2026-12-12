/**
 * DATE DEMO — fictive, doar pentru prototip. Nu provin din API și nu reprezintă persoane reale.
 * Sunt importate EXCLUSIV din api/client.ts, când VITE_USE_MOCK=true.
 */
import type * as T from '../types';

export const profile: T.CreatorProfile = {
  id: 'cr_demo_1', displayName: 'Ana Demo', handle: '@ana.demo', bio: 'Creatoare de conținut lifestyle și beauty din Cluj. Rutine simple, produse testate cinstit, mult umor.',
  location: 'Cluj-Napoca, România', languages: ['Română', 'Engleză'], categories: ['Beauty', 'Lifestyle', 'Travel'],
  profileCompletion: 82, publicUrl: '/c/ana-demo', messagePriceCredits: 15,
};

export const socialAccounts: T.SocialAccount[] = [
  { id: 's1', platform: 'instagram', handle: '@ana.demo', followers: 128400, engagementRate: 4.2, connected: true, lastSync: '2026-12-08', status: 'ok' },
  { id: 's2', platform: 'tiktok', handle: '@ana.demo', followers: 312000, engagementRate: 7.8, connected: true, lastSync: '2026-12-07', status: 'ok' },
  { id: 's3', platform: 'youtube', handle: 'Ana Demo', followers: 41200, engagementRate: 3.1, connected: true, lastSync: '2026-11-20', status: 'expired' },
  { id: 's4', platform: 'facebook', handle: '', followers: 0, engagementRate: 0, connected: false, status: 'disconnected' },
];

export const dashboard: T.DashboardSummary = {
  available: 8420, pending: 3150, monthEarnings: 11570, monthDelta: 18, profileViews: 2340, viewsDelta: -4,
  pendingApprovals: 3, newRequests: 4, unreadMessages: 2, activeLicenses: 3,
  earningsByMonth: [
    { label: 'Iul', classic: 4200, licensing: 1200 }, { label: 'Aug', classic: 3800, licensing: 2100 }, { label: 'Sep', classic: 5100, licensing: 2600 },
    { label: 'Oct', classic: 4600, licensing: 3900 }, { label: 'Nov', classic: 5200, licensing: 4600 }, { label: 'Dec', classic: 6100, licensing: 5470 },
  ],
  tasks: [
    { id: 't1', title: '3 reclame AI așteaptă aprobarea ta', to: '/creator/approvals', kind: 'approval' },
    { id: 't2', title: '4 cereri noi de colaborare', to: '/creator/requests', kind: 'request' },
    { id: 't3', title: 'Reconectează contul YouTube (token expirat)', to: '/creator/social-accounts', kind: 'account' },
    { id: 't4', title: '2 mesaje necitite de la branduri', to: '/creator/messages', kind: 'message' },
  ],
};

export const contentAnalysis: T.ContentAnalysis = {
  analyzedPosts: 486, lastRun: '2026-12-06', sufficientData: true,
  themes: [{ label: 'Skincare', value: 34 }, { label: 'Machiaj', value: 22 }, { label: 'Călătorii', value: 18 }, { label: 'Fitness', value: 14 }, { label: 'Food', value: 12 }],
  tone: ['Prietenos', 'Educativ', 'Umoristic', 'Autentic'], brandSafety: 96,
  formats: [{ label: 'Reels / video scurt', value: 58 }, { label: 'Carusel', value: 24 }, { label: 'Video lung', value: 11 }, { label: 'Foto', value: 7 }],
  topPosts: [
    { id: 'p1', platform: 'tiktok', title: 'Rutina de seară în 60 de secunde', engagement: 12.4, date: '2026-11-21' },
    { id: 'p2', platform: 'instagram', title: '3 greșeli cu SPF iarna', engagement: 9.1, date: '2026-11-14' },
    { id: 'p3', platform: 'youtube', title: 'Weekend în Sibiu, buget mic', engagement: 6.3, date: '2026-10-30' },
  ],
  insights: [
    'Videoclipurile sub 45 de secunde au engagement cu 38% peste media ta.',
    'Postările educative despre skincare generează cele mai multe salvări.',
    'Audiența răspunde mai bine la recomandări cu preț vizibil.',
  ],
};

export const audience: T.AudienceData = {
  totalFollowers: 481600,
  ageGroups: [{ label: '13–17', value: 6 }, { label: '18–24', value: 38 }, { label: '25–34', value: 36 }, { label: '35–44', value: 14 }, { label: '45+', value: 6 }],
  gender: [{ label: 'Femei', value: 74 }, { label: 'Bărbați', value: 24 }, { label: 'Nespecificat', value: 2 }],
  countries: [{ label: 'România', value: 71 }, { label: 'Republica Moldova', value: 9 }, { label: 'Italia', value: 6 }, { label: 'Spania', value: 5 }, { label: 'Altele', value: 9 }],
  cities: [{ label: 'București', value: 24 }, { label: 'Cluj-Napoca', value: 15 }, { label: 'Iași', value: 9 }, { label: 'Timișoara', value: 8 }],
  interests: [{ label: 'Frumusețe', value: 68 }, { label: 'Modă', value: 52 }, { label: 'Călătorii', value: 41 }, { label: 'Wellness', value: 36 }, { label: 'Tehnologie', value: 18 }],
  growth: [402, 418, 431, 447, 462, 481.6], growthLabels: ['Iul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], authenticity: 93,
};

export const digitalTwin: T.DigitalTwin = {
  image: { status: 'ready', samples: 24, requiredSamples: 20, updatedAt: '2026-11-02' },
  voice: { status: 'processing', minutes: 6, requiredMinutes: 10 },
  watermark: true,
};

export const services: T.Service[] = [
  { id: 'sv1', name: 'Reel Instagram dedicat', type: 'classic', description: 'Video 30–60s, 1 rundă de revizuire, link în story.', price: 3500, unit: 'per livrabil', deliveryDays: 7, active: true },
  { id: 'sv2', name: 'Video TikTok', type: 'classic', description: 'Video nativ, hook în primele 2 secunde.', price: 4200, unit: 'per livrabil', deliveryDays: 5, active: true },
  { id: 'sv3', name: 'Licență imagine – reclame AI', type: 'ai_license', description: 'Brandul generează reclame cu imaginea ta, după aprobarea fiecărei reclame.', price: 2500, unit: 'per lună / brand', active: true },
  { id: 'sv4', name: 'Licență voce – reclame AI', type: 'ai_license', description: 'Voiceover generat cu vocea ta, doar pe textele aprobate.', price: 1800, unit: 'per lună / brand', active: false },
  { id: 'sv5', name: 'Mesaj de la brand', type: 'message', description: 'Costul în credite plătit de brand pentru a iniția o conversație.', price: 15, unit: 'credite / conversație', active: true },
];

export const requests: T.CollabRequest[] = [
  { id: 'r1', brand: 'Brand Demo Skincare', product: 'Ser cu vitamina C', type: 'ai_ad', budget: 5000, deliverables: '3 reclame AI (imagine + voce), 30 zile, Instagram + TikTok', deadline: '2026-12-20', message: 'Ne-ar plăcea o campanie de iarnă cu tonul tău educativ.', receivedAt: '2026-12-08', status: 'new', category: 'Beauty' },
  { id: 'r2', brand: 'Demo Outdoor Co.', product: 'Geacă de iarnă', type: 'classic', budget: 7200, deliverables: '1 Reel + 3 story-uri', deadline: '2026-12-28', message: 'Filmare la munte, transport inclus.', receivedAt: '2026-12-07', status: 'new', category: 'Modă' },
  { id: 'r3', brand: 'Cafenea Demo', product: 'Abonament cafea', type: 'classic', budget: 1800, deliverables: '1 video TikTok', deadline: '2026-12-18', message: 'Colaborare locală în Cluj.', receivedAt: '2026-12-05', status: 'new', category: 'Food' },
  { id: 'r4', brand: 'Demo Bet', product: 'Aplicație pariuri', type: 'ai_ad', budget: 15000, deliverables: '5 reclame AI', deadline: '2026-12-31', message: '—', receivedAt: '2026-12-04', status: 'new', category: 'Jocuri de noroc', violatesRestriction: 'Jocuri de noroc / pariuri' },
];

export const collaborations: T.Collaboration[] = [
  { id: 'c1', brand: 'Demo Cosmetics', title: 'Campanie Black Friday – rutina de seară', type: 'classic', amount: 4200, dueDate: '2026-12-12', progress: 70, stage: 'review' },
  { id: 'c2', brand: 'Brand Demo Skincare', title: 'Reclame AI – SPF de iarnă', type: 'ai_ad', amount: 2500, dueDate: '2026-12-30', progress: 40, stage: 'production' },
  { id: 'c3', brand: 'Demo Travel', title: 'City break Sibiu', type: 'classic', amount: 3800, dueDate: '2026-11-30', progress: 100, stage: 'published' },
];

export const licenses: T.License[] = [
  { id: 'l1', brand: 'Brand Demo Skincare', product: 'Linia SPF', assets: ['image', 'voice'], channels: ['Instagram', 'TikTok'], territory: ['România'], startDate: '2026-11-15', endDate: '2027-01-15', fee: 4300, status: 'active', adsGenerated: 4 },
  { id: 'l2', brand: 'Demo Cosmetics', product: 'Rujuri mate', assets: ['image'], channels: ['Instagram', 'Facebook', 'Display web'], territory: ['România', 'Republica Moldova'], startDate: '2026-10-01', endDate: '2026-12-31', fee: 2500, status: 'active', adsGenerated: 7 },
  { id: 'l3', brand: 'Demo Fitness', product: 'Abonament sală', assets: ['image', 'voice'], channels: ['TikTok'], territory: ['România'], startDate: '2026-12-10', endDate: '2027-02-10', fee: 3900, status: 'pending_consent', adsGenerated: 0 },
  { id: 'l4', brand: 'Demo Fashion', product: 'Colecția de toamnă', assets: ['image'], channels: ['Instagram'], territory: ['România'], startDate: '2026-08-01', endDate: '2026-10-31', fee: 2200, status: 'expired', adsGenerated: 5 },
];

export const restrictions: T.Restrictions = {
  categories: ['Jocuri de noroc / pariuri', 'Alcool', 'Tutun și vape', 'Politică'],
  brands: ['Demo Bet'], keywords: ['slăbire rapidă', 'garantat 100%'], requireManualApproval: true,
};
export const restrictionCategoryOptions = [
  'Jocuri de noroc / pariuri', 'Alcool', 'Tutun și vape', 'Politică', 'Crypto și investiții speculative', 'Suplimente pentru slăbit',
  'Credite rapide', 'Conținut pentru adulți', 'Arme', 'Religie', 'Fast-food', 'Fast-fashion',
];

export const approvals: T.Approval[] = [
  { id: 'a1', brand: 'Brand Demo Skincare', product: 'SPF 50 de iarnă', licenseId: 'l1', format: 'Video 9:16 · 15s', channel: 'Instagram Reels', script: 'Iarna nu înseamnă pauză de la SPF. Eu îl folosesc zilnic, chiar și când e înnorat.', caption: 'Protecție și iarna ❄️ #reclamă #generatAI', usesImage: true, usesVoice: true, submittedAt: '2026-12-08', expiresAt: '2026-12-11', duration: '0:15' },
  { id: 'a2', brand: 'Demo Cosmetics', product: 'Ruj mat Nude 03', licenseId: 'l2', format: 'Imagine 4:5', channel: 'Instagram Feed', script: '—', caption: 'Nuanța mea de zi cu zi. #reclamă #generatAI', usesImage: true, usesVoice: false, submittedAt: '2026-12-07', expiresAt: '2026-12-10', duration: '—' },
  { id: 'a3', brand: 'Demo Cosmetics', product: 'Ruj mat Berry 07', licenseId: 'l2', format: 'Banner 1200×628', channel: 'Display web', script: '—', caption: 'Rezistă toată ziua. #reclamă', usesImage: true, usesVoice: false, submittedAt: '2026-12-06', expiresAt: '2026-12-09', duration: '—' },
];

export const creatives: T.Creative[] = [
  { id: 'k1', brand: 'Brand Demo Skincare', product: 'SPF 30', format: 'Video 9:16', channel: 'TikTok', type: 'ai_ad', status: 'published', date: '2026-11-28', impressions: 184000 },
  { id: 'k2', brand: 'Demo Cosmetics', product: 'Ruj mat Nude 01', format: 'Imagine 4:5', channel: 'Instagram', type: 'ai_ad', status: 'approved', date: '2026-11-25' },
  { id: 'k3', brand: 'Demo Cosmetics', product: 'Ruj mat Red 05', format: 'Video 9:16', channel: 'Instagram', type: 'ai_ad', status: 'rejected', date: '2026-11-22', reason: 'Textul promitea un efect nerealist.' },
  { id: 'k4', brand: 'Demo Travel', product: 'City break Sibiu', format: 'Video 16:9', channel: 'YouTube', type: 'classic', status: 'published', date: '2026-11-30', impressions: 52000 },
  { id: 'k5', brand: 'Demo Fashion', product: 'Colecția de toamnă', format: 'Carusel', channel: 'Instagram', type: 'ai_ad', status: 'expired', date: '2026-09-15', impressions: 96000 },
];

export const conversations: T.Conversation[] = [
  { id: 'cv1', brand: 'Brand Demo Skincare', contact: 'Ioana, Marketing', lastMessage: 'Putem muta termenul pentru a doua reclamă?', updatedAt: '2026-12-08T15:42', unread: 1, creditsPaid: 15 },
  { id: 'cv2', brand: 'Demo Outdoor Co.', contact: 'Radu, Brand Manager', lastMessage: 'Ți-am trimis cererea de colaborare.', updatedAt: '2026-12-07T10:05', unread: 1, creditsPaid: 15 },
  { id: 'cv3', brand: 'Demo Cosmetics', contact: 'Elena, PR', lastMessage: 'Mulțumim, reel-ul arată super!', updatedAt: '2026-12-02T18:20', unread: 0, creditsPaid: 15 },
];
export const messages: T.Message[] = [
  { id: 'm1', conversationId: 'cv1', from: 'brand', text: 'Bună, Ana! Prima reclamă AI a ieșit foarte bine.', at: '2026-12-08T15:30' },
  { id: 'm2', conversationId: 'cv1', from: 'creator', text: 'Mulțumesc! Am aprobat-o azi dimineață.', at: '2026-12-08T15:36' },
  { id: 'm3', conversationId: 'cv1', from: 'brand', text: 'Putem muta termenul pentru a doua reclamă?', at: '2026-12-08T15:42' },
  { id: 'm4', conversationId: 'cv2', from: 'brand', text: 'Salut! Ți-am trimis cererea de colaborare.', at: '2026-12-07T10:05' },
  { id: 'm5', conversationId: 'cv3', from: 'brand', text: 'Mulțumim, reel-ul arată super!', at: '2026-12-02T18:20' },
];

export const earnings: T.Earnings = {
  available: 8420, pending: 3150, lifetime: 64200, commissionRate: 15, payoutMethod: 'IBAN ···· 4821',
  transactions: [
    { id: 'tx1', date: '2026-12-07', description: 'Licență · Brand Demo Skincare (dec.)', type: 'licensing', amount: 2150, status: 'pending' },
    { id: 'tx2', date: '2026-12-05', description: 'Colaborare · Demo Travel', type: 'collaboration', amount: 3800, status: 'completed' },
    { id: 'tx3', date: '2026-12-05', description: 'Comision platformă (15%)', type: 'fee', amount: -570, status: 'completed' },
    { id: 'tx4', date: '2026-12-03', description: 'Conversații plătite (12)', type: 'message', amount: 540, status: 'completed' },
    { id: 'tx5', date: '2026-12-01', description: 'Retragere în cont bancar', type: 'withdrawal', amount: -5000, status: 'completed' },
    { id: 'tx6', date: '2026-11-28', description: 'Licență · Demo Cosmetics (nov.)', type: 'licensing', amount: 2500, status: 'completed' },
  ],
};

export const settings: T.AccountSettings = {
  email: 'ana.demo@example.com', phone: '+40 700 000 000', language: 'ro', twoFactor: false,
  notifications: { requests: true, approvals: true, messages: true, payments: true, marketing: false },
};
