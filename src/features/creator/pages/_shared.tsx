import { Camera, Music2, PlayCircle, Users } from 'lucide-react';
import type { Platform } from '../api/types';
import type { Status } from '@/shared/components';

/** Lucide nu mai include logo-uri de brand; folosim iconuri generice + numele platformei în text. */
export const platformLabel: Record<Platform, string> = { instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', facebook: 'Facebook' };
const icons = { instagram: Camera, tiktok: Music2, youtube: PlayCircle, facebook: Users };
export function PlatformIcon({ platform, size = 20 }: { platform: Platform; size?: number }) {
  const I = icons[platform];
  return <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-control bg-primary-light text-on-light" aria-hidden><I size={size} strokeWidth={1.75} /></span>;
}

export const typeLabel = { classic: 'Colaborare clasică', ai_ad: 'Reclamă AI' } as const;
export const typeStatus: Record<'classic' | 'ai_ad', Status> = { classic: 'neutral', ai_ad: 'ai' };
