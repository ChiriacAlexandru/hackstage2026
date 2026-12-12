import { DEMO_CREATORS, type DemoCreator } from './creators';
import { ASSETS, CAMPAIGNS, campaignImg, creatorImg } from './assets';

export interface Card { url: string; creator?: DemoCreator; }

/** Ordered cards for the universe: Nova first, then the two runner-ups of the matching demo, then everyone else + campaign visuals. */
export function buildCards(): Card[] {
  const byId = (id: string) => DEMO_CREATORS.find((c) => c.id === id)!;
  const rest = DEMO_CREATORS.filter((c) => !['tokyo', 'music'].includes(c.id));
  const cards: Card[] = [
    { url: ASSETS.nova.neutral, creator: { id: 'nova', name: 'Nova', category: 'Muzică & lifestyle', audience: '149K', engagement: '6,8%', platforms: ['IG', 'TT'] } },
    { url: creatorImg('tokyo'), creator: byId('tokyo') },
    { url: creatorImg('music'), creator: byId('music') },
    ...rest.map((c) => ({ url: creatorImg(c.id), creator: c })),
  ];
  CAMPAIGNS.forEach((c, i) => cards.splice(6 + i * 3, 0, { url: campaignImg(c) }));
  return cards;
}

/** Slots that carry information chips during discovery / scores during matching. */
export const CHIP_SLOTS = [5, 8, 11, 14];
export const SCORE_SLOTS = [0, 1, 2];
export const universeCards = buildCards;
