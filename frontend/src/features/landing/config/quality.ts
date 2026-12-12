export type Tier = 'high' | 'medium' | 'low';
export interface QualitySettings {
  planes: number;
  particles: number;
  floating: number;
  dpr: number;
  gallery: number;
  waveformBars: number;
}
export const QUALITY: Record<Tier, QualitySettings> = {
  high: { planes: 48, particles: 24000, floating: 900, dpr: 1.75, gallery: 21, waveformBars: 56 },
  medium: { planes: 30, particles: 11000, floating: 450, dpr: 1.5, gallery: 15, waveformBars: 40 },
  low: { planes: 14, particles: 3500, floating: 160, dpr: 1, gallery: 9, waveformBars: 24 },
};
export const nextLower = (t: Tier): Tier => (t === 'high' ? 'medium' : 'low');
