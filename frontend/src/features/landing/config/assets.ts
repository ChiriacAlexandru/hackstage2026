import { DEMO_CREATORS } from './creators';

const base = '/landing';
/** Small variant (≈210–400px) for cards in the 3D scene; full-size file for close-ups. */
export const creatorImg = (id: string) => `${base}/${id}-sm.webp`;
export const campaignImg = (id: string) => `${base}/${id}.webp`;

export const ASSETS = {
  nova: {
    neutral: `${base}/muse.webp`,
    smile: `${base}/smile.webp`,
    headphones: `${base}/wearing.webp`,
    closeup: `${base}/close.webp`,
    ad: `${base}/ad.webp`,
    adSmall: `${base}/ad-sm.webp`,
    lifestyle: `${base}/lifestyle.webp`,
  },
  product: {
    front: `${base}/front.webp`,
    threeQuarter: `${base}/phones.webp`,
    commercial: `${base}/product.webp`,
  },
};

export const CAMPAIGNS = ['serum', 'couture', 'coffee', 'sneaker', 'soda', 'island', 'phones', 'lifestyle'] as const;

/** Textures required before the hero is revealed (kept small, < ~400 KB). */
export const CRITICAL_KEYS: string[] = [
  ...DEMO_CREATORS.slice(0, 12).map((c) => creatorImg(c.id)),
  ASSETS.nova.neutral,
];

/** Loaded after reveal, in priority order of the scroll story. */
export const DEFERRED_KEYS: string[] = [
  ...DEMO_CREATORS.slice(12).map((c) => creatorImg(c.id)),
  ASSETS.nova.headphones,
  ASSETS.nova.ad,
  ASSETS.product.commercial,
  ...CAMPAIGNS.map((c) => campaignImg(c)),
];
