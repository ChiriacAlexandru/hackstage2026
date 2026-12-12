/** Scroll progress ranges (0..1) — single source of truth for typography, camera and scene logic. */
export const P = {
  heroOut: [0.085, 0.14],
  discIn: [0.165, 0.2], discOut: [0.285, 0.315],
  matchIn: [0.345, 0.385], matchOut: [0.455, 0.485],
  twinIn: [0.525, 0.55], twinOut: [0.635, 0.655],
  studioIn: [0.675, 0.7], studioOut: [0.775, 0.8],
  adIn: [0.835, 0.865], adOut: [0.925, 0.945],
  endIn: [0.965, 0.99],
  // visual phases
  constellation: [0.3, 0.405], pickWinner: [0.44, 0.49],
  consent: [0.53, 0.58], particles: [0.59, 0.655],
  studioFragments: [0.685, 0.765], converge: [0.765, 0.815], adReveal: [0.8, 0.84],
  gallery: [0.935, 0.975], light: [0.95, 0.99],
} as const;

export const SCENES = [
  { id: 'universe', label: '01 / UNIVERS', at: 0 },
  { id: 'discovery', label: '02 / DESCOPERIRE', at: 0.19 },
  { id: 'matching', label: '03 / INTELIGENȚĂ', at: 0.4 },
  { id: 'identity', label: '04 / IDENTITATE', at: 0.56 },
  { id: 'creation', label: '05 / CREAȚIE', at: 0.72 },
  { id: 'delivery', label: '06 / LIVRARE', at: 0.88 },
  { id: 'start', label: '07 / START', at: 1 },
] as const;

export const SCROLL_VH = { desktop: 720, tablet: 600, mobile: 520 };
