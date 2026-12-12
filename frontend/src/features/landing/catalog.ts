// Coordinates are optical centres (percent of the stage), width and roll.
// Foreground frames clear the centre first. The next ring travels into focus.
export type Frame = [
  file: string,
  x: number,
  y: number,
  width: number,
  roll: number,
  opacity: number,
];
export const creators = [
  'beauty',
  'music',
  'denim',
  'photo',
  'fashion',
  'travel',
  'gaming',
  'running',
  'chef',
  'skincare',
  'tech',
  'meadow',
  'ski',
  'design',
  'model',
  'tokyo',
  'surf',
  'director',
];
export const orbitPoses = (mobile: boolean) =>
  mobile
    ? [
        [83, 30, 22],
        [17, 30, 20],
        [50, 17, 18],
      ]
    : [
        [75, 39, 14],
        [25, 32, 9],
        [30, 55, 9],
      ];
export const foreground: Frame[] = [
  ['beauty', 10, 40, 15, -9, 1],
  ['music', 90, 37, 14, 9, 1],
  ['photo', 17, 79, 11, 8, 0.95],
  ['fashion', 83, 76, 12, -7, 1],
  ['denim', 23, 20, 7.2, 6, 0.83],
  ['gaming', 75.5, 19, 7.4, -7, 0.88],
  ['travel', -3, 73, 12, -9, 0.74],
  ['skincare', 102, 66, 10, 8, 0.82],
  ['model', -1, 15, 6, 9, 0.39],
  ['tech', 101, 15, 6, -6, 0.38],
  ['running', 31, 93, 7, -7, 0.55],
  ['meadow', 68, 94, 8, 7, 0.58],
  ['director', 35, 16, 3.8, -5, 0.38],
  ['ski', 65, 16, 3.8, 8, 0.4],
  ['chef', 23, 59, 4.6, -7, 0.57],
  ['surf', 77, 55, 4, 7, 0.53],
  ['design', 3, 91, 5, 8, 0.22],
  ['tokyo', 98, 92, 5, -12, 0.22],
];
export const mobileFrames: Frame[] = [
  ['beauty', 11, 23, 24, -10, 1],
  ['music', 88, 22, 22, 9, 1],
  ['photo', 14, 80, 20, 10, 0.88],
  ['fashion', 87, 80, 24, -8, 1],
  ['denim', 38, 15, 12, 6, 0.68],
  ['gaming', 62, 17, 14, -7, 0.72],
  ['travel', -4, 63, 12, -10, 0.6],
  ['skincare', 104, 41, 12, 8, 0.55],
  ['running', 39, 85, 11, -7, 0.5],
  ['meadow', 61, 83, 12, 7, 0.62],
];
export const matches = [
  {
    file: 'muse',
    name: 'Maya Ellis',
    role: 'Music',
    followers: '218K',
    rate: '6.8%',
    platform: 'TikTok',
    score: 98,
  },
  {
    file: 'design',
    name: 'Leo Cruz',
    role: 'Design',
    followers: '125K',
    rate: '5.2%',
    platform: 'Instagram',
    score: 94,
  },
  {
    file: 'tokyo',
    name: 'Rei Mori',
    role: 'Travel',
    followers: '96K',
    rate: '5.9%',
    platform: 'YouTube',
    score: 89,
  },
];
export const imageUrl = (name: string) => '/landing/' + name + '.webp';
export const posters = ['serum', 'couture', 'coffee', 'ad', 'sneaker', 'soda', 'island', 'product'];
