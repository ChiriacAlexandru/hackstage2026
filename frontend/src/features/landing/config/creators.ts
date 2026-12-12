/** DEMO data — fictional creators used only by the landing experience (never real application data). */
export interface DemoCreator {
  id: string;
  name: string;
  category: string;
  audience: string;
  engagement: string;
  platforms: string[];
}

export const DEMO_CREATORS: DemoCreator[] = [
  { id: 'amara-fashion', name: 'Amara V.', category: 'Fashion', audience: '184K', engagement: '5,2%', platforms: ['IG', 'TT'] },
  { id: 'luca-tech', name: 'Luca M.', category: 'Tehnologie', audience: '96K', engagement: '4,1%', platforms: ['YT', 'IG'] },
  { id: 'mina-beauty', name: 'Mina R.', category: 'Beauty', audience: '212K', engagement: '6,0%', platforms: ['IG', 'TT'] },
  { id: 'teo-fitness', name: 'Teo B.', category: 'Fitness', audience: '141K', engagement: '4,8%', platforms: ['TT', 'YT'] },
  { id: 'sofia-food', name: 'Sofia D.', category: 'Food', audience: '77K', engagement: '7,1%', platforms: ['IG'] },
  { id: 'dani-gaming', name: 'Dani K.', category: 'Gaming', audience: '253K', engagement: '3,9%', platforms: ['YT', 'TW'] },
  { id: 'iris-travel', name: 'Iris P.', category: 'Travel', audience: '119K', engagement: '5,5%', platforms: ['IG', 'YT'] },
  { id: 'kai-lifestyle', name: 'Kai O.', category: 'Lifestyle', audience: '88K', engagement: '5,9%', platforms: ['IG', 'TT'] },
  { id: 'nora-music', name: 'Nora L.', category: 'Muzică', audience: '167K', engagement: '6,4%', platforms: ['TT', 'IG'] },
  { id: 'victor-creative', name: 'Victor S.', category: 'Creative', audience: '64K', engagement: '4,6%', platforms: ['IG'] },
  { id: 'elena-photo', name: 'Elena T.', category: 'Foto', audience: '102K', engagement: '5,0%', platforms: ['IG', 'YT'] },
  { id: 'zoe-skincare', name: 'Zoe A.', category: 'Skincare', audience: '196K', engagement: '6,7%', platforms: ['IG', 'TT'] },
  { id: 'andrei-street', name: 'Andrei C.', category: 'Streetwear', audience: '73K', engagement: '4,4%', platforms: ['IG', 'TT'] },
  { id: 'lia-wellness', name: 'Lia H.', category: 'Wellness', audience: '131K', engagement: '5,8%', platforms: ['IG'] },
  { id: 'omar-sneakers', name: 'Omar J.', category: 'Sneakers', audience: '158K', engagement: '4,9%', platforms: ['TT', 'YT'] },
  { id: 'maya-art', name: 'Maya F.', category: 'Artă', audience: '59K', engagement: '7,3%', platforms: ['IG'] },
  { id: 'radu-coffee', name: 'Radu N.', category: 'Coffee', audience: '48K', engagement: '6,1%', platforms: ['IG', 'TT'] },
  { id: 'ioana-style', name: 'Ioana G.', category: 'Fashion', audience: '174K', engagement: '5,3%', platforms: ['IG', 'YT'] },
  { id: 'jade-dance', name: 'Jade W.', category: 'Dans', audience: '205K', engagement: '6,2%', platforms: ['TT'] },
  { id: 'sam-audio', name: 'Sam E.', category: 'Audio', audience: '83K', engagement: '5,7%', platforms: ['YT', 'IG'] },
];

/** The campaign protagonist (fictional). Always rank 0 in the matching demo. */
export const MAIN_CREATOR = { id: 'nova', name: 'Nova', category: 'Muzică & lifestyle', audience: '149K', engagement: '6,8%', score: 98 };

/** Illustrative scores shown in the matching sequence. */
export const MATCH_RANKING = [
  { id: 'nova', score: 98 },
  { id: 'nora-music', score: 94 },
  { id: 'sam-audio', score: 89 },
] as const;

export const MATCH_CRITERIA = ['Audiență relevantă', 'Conținut compatibil', 'Aliniere de brand', 'Engagement', 'Stil creativ'];
