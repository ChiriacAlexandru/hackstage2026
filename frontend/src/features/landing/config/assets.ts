import { DEMO_CREATORS } from './creators';

const base = '/landing';
export const creatorImg = (id: string, w: 320 | 640 = 320) => `${base}/creators/${id}-${w}.webp`;
export const campaignImg = (id: string, w: 320 | 640 = 640) => `${base}/campaigns/${id}-${w}.webp`;

export const ASSETS = {
  nova: {
    neutral: `${base}/main/nova-neutral-640.webp`,
    neutralHi: `${base}/main/nova-neutral.webp`,
    smile: `${base}/main/nova-smile.webp`,
    headphones: `${base}/main/nova-headphones-640.webp`,
    closeup: `${base}/main/nova-closeup.webp`,
    ad: `${base}/main/nova-ad-vertical.webp`,
    adSmall: `${base}/main/nova-ad-vertical-360.webp`,
    lifestyle: `${base}/main/nova-lifestyle.webp`,
  },
  product: {
    front: `${base}/products/headphones-front.webp`,
    threeQuarter: `${base}/products/headphones-three-quarter.webp`,
    commercial: `${base}/products/headphones-commercial.webp`,
  },
  poster: `${base}/posters/hero-poster.webp`,
};

export const CAMPAIGNS = ['skincare', 'fashion', 'tech', 'fitness', 'music', 'lifestyle', 'coffee', 'travel'] as const;

/** Textures required before the hero is revealed (kept small, < ~400 KB). */
export const CRITICAL_KEYS: string[] = [
  ...DEMO_CREATORS.slice(0, 12).map((c) => creatorImg(c.id, 320)),
  ASSETS.nova.neutral,
];

/** Loaded after reveal, in priority order of the scroll story. */
export const DEFERRED_KEYS: string[] = [
  ...DEMO_CREATORS.slice(12).map((c) => creatorImg(c.id, 320)),
  ASSETS.nova.headphones,
  ASSETS.nova.ad,
  ASSETS.product.commercial,
  ...CAMPAIGNS.map((c) => campaignImg(c, 320)),
];
