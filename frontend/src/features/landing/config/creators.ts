/** DEMO data — fictional creators used only by the landing experience (never real application data). */
export interface DemoCreator {
  id: string; // matches the file name in /public/landing
  name: string;
  category: string;
  audience: string;
  engagement: string;
  platforms: string[];
}

export const DEMO_CREATORS: DemoCreator[] = [
  { id: 'beauty', name: 'Mina R.', category: 'Beauty', audience: '212K', engagement: '6,0%', platforms: ['IG', 'TT'] },
  { id: 'music', name: 'Dex L.', category: 'Muzică', audience: '167K', engagement: '6,4%', platforms: ['TT', 'IG'] },
  { id: 'denim', name: 'Kai O.', category: 'Fashion', audience: '88K', engagement: '5,9%', platforms: ['IG', 'TT'] },
  { id: 'photo', name: 'Teo B.', category: 'Streetwear', audience: '141K', engagement: '4,8%', platforms: ['TT', 'YT'] },
  { id: 'fashion', name: 'Amara V.', category: 'Fashion', audience: '184K', engagement: '5,2%', platforms: ['IG', 'TT'] },
  { id: 'travel', name: 'Iris P.', category: 'Travel', audience: '119K', engagement: '5,5%', platforms: ['IG', 'YT'] },
  { id: 'gaming', name: 'Dani K.', category: 'Gaming', audience: '253K', engagement: '3,9%', platforms: ['YT', 'TW'] },
  { id: 'running', name: 'Lia H.', category: 'Fitness', audience: '131K', engagement: '5,8%', platforms: ['IG'] },
  { id: 'chef', name: 'Sofia D.', category: 'Food', audience: '77K', engagement: '7,1%', platforms: ['IG'] },
  { id: 'skincare', name: 'Zoe A.', category: 'Skincare', audience: '196K', engagement: '6,7%', platforms: ['IG', 'TT'] },
  { id: 'tech', name: 'Luca M.', category: 'Tehnologie', audience: '96K', engagement: '4,1%', platforms: ['YT', 'IG'] },
  { id: 'meadow', name: 'Maya F.', category: 'Lifestyle', audience: '59K', engagement: '7,3%', platforms: ['IG'] },
  { id: 'ski', name: 'Elena T.', category: 'Outdoor', audience: '102K', engagement: '5,0%', platforms: ['IG', 'YT'] },
  { id: 'design', name: 'Leo C.', category: 'Design', audience: '125K', engagement: '5,2%', platforms: ['IG'] },
  { id: 'model', name: 'Ioana G.', category: 'Modeling', audience: '174K', engagement: '5,3%', platforms: ['IG', 'YT'] },
  { id: 'tokyo', name: 'Rei M.', category: 'Travel', audience: '96K', engagement: '5,9%', platforms: ['YT', 'IG'] },
  { id: 'surf', name: 'Omar J.', category: 'Sport', audience: '158K', engagement: '4,9%', platforms: ['TT', 'YT'] },
  { id: 'director', name: 'Victor S.', category: 'Creative', audience: '64K', engagement: '4,6%', platforms: ['IG'] },
];

/** The campaign protagonist (fictional). Always rank 0 in the matching demo. */
export const MAIN_CREATOR = { id: 'nova', name: 'Nova', category: 'Muzică & lifestyle', audience: '149K', engagement: '6,8%', score: 98 };

/** Illustrative scores shown in the matching sequence. */
export const MATCH_RANKING = [
  { id: 'nova', score: 98 },
  { id: 'tokyo', score: 94 },
  { id: 'music', score: 89 },
] as const;

export const MATCH_CRITERIA = ['Audiență relevantă', 'Conținut compatibil', 'Aliniere de brand', 'Engagement', 'Stil creativ'];
