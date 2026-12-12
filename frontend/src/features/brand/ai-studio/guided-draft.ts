import { useCallback, useRef, useState } from 'react';
import type {
  BrandCampaign,
  BrandProduct,
  CampaignCreate,
  CampaignCreativeBrief,
  Platform,
} from '../api/types';

type Version = { id: string; version: number };

export interface StudioDraft {
  step: number;
  productId: string;
  campaignId: string;
  creatorId: string;
  platform: Platform;
  style: string;
  tone: string;
  format: string;
  duration: number;
  language: string;
  message: string;
  audience: string;
  benefits: string;
  cta: string;
  instructions: string;
  collaborationId: string;
  scriptId: string;
  confirmed?: Version & { brief: string };
  edits?: Version & { dialogue: string[] };
  creation?: { key: string; payload: CampaignCreate };
  scriptRequest?: { key: string; scriptId: string; version: number };
}

export function newDraft(
  product?: BrandProduct,
  campaign?: BrandCampaign,
  creatorId = '',
): StudioDraft {
  return {
    step: 0,
    productId: product?.id || campaign?.productId || '',
    campaignId: campaign?.id || '',
    creatorId:
      creatorId ||
      campaign?.creators.find(
        (creator) => creator.role === 'Licență AI' && creator.decision !== 'declined',
      )?.id ||
      '',
    platform: campaign?.channels[0] || 'instagram',
    style: campaign?.visualStyle ?? 'Realistic UGC',
    tone: campaign?.tone ?? 'Natural',
    format: campaign?.aspectRatio || '9:16',
    duration: campaign?.durationSeconds ?? 15,
    language: campaign?.language || 'ro',
    message: campaign?.brief ?? '',
    audience: campaign?.targetAudience ?? product?.targetAudience ?? '',
    benefits: product?.keyBenefits.join('\n') || '',
    cta: campaign?.callToAction || '',
    instructions: campaign?.requirements || '',
    collaborationId: '',
    scriptId: '',
  };
}

export function creativeBrief(
  draft: StudioDraft,
  product: BrandProduct,
  campaign?: BrandCampaign,
): CampaignCreativeBrief {
  const initialBenefits = product.keyBenefits.join('\n');
  const extraBenefits =
    draft.benefits.trim() !== initialBenefits.trim()
      ? draft.benefits.trim() || 'Folosește doar beneficiile menționate în mesaj.'
      : '';
  return {
    brief: draft.message.trim(),
    targetAudience: draft.audience.trim(),
    channels:
      campaign?.channels[0] === draft.platform
        ? campaign.channels
        : [
            draft.platform,
            ...(campaign?.channels.filter((channel) => channel !== draft.platform) ?? []),
          ],
    language: draft.language,
    durationSeconds: draft.duration,
    aspectRatio: draft.format,
    tone: draft.tone,
    visualStyle: draft.style,
    callToAction: draft.cta.trim(),
    requirements: [
      draft.instructions.trim(),
      extraBenefits && `Beneficii de evidențiat\n${extraBenefits}`,
    ]
      .filter(Boolean)
      .join('\n\n'),
  };
}

export function draftSignature(draft: StudioDraft) {
  const {
    platform,
    style,
    tone,
    format,
    duration,
    language,
    message,
    audience,
    benefits,
    cta,
    instructions,
  } = draft;
  return JSON.stringify([
    platform,
    style,
    tone,
    format,
    duration,
    language,
    message,
    audience,
    benefits,
    cta,
    instructions,
  ]);
}

export function loadDraft(key: string) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return undefined;
    const saved: StudioDraft = JSON.parse(raw);
    if (
      typeof saved?.productId === 'string' &&
      Number.isInteger(saved.step) &&
      saved.step >= 0 &&
      saved.step <= 5
    ) {
      return { ...newDraft(), ...saved };
    }
  } catch {
    // The active draft remains usable when storage is disabled.
  }
}

export const campaignDraftKey = (accountId: string, campaignId: string) =>
  `ai-studio:v2:${accountId}:campaign:${campaignId}`;

export function useStudioDraft(accountId: string, key: string, initial: StudioDraft) {
  const [draft, setDraft] = useState(initial);
  const current = useRef(draft);
  const update = useCallback(
    (change: Partial<StudioDraft> | ((previous: StudioDraft) => StudioDraft)) => {
      const next =
        typeof change === 'function' ? change(current.current) : { ...current.current, ...change };
      current.current = next;
      try {
        const serialized = JSON.stringify(next);
        localStorage.setItem(key, serialized);
        if (next.campaignId)
          localStorage.setItem(campaignDraftKey(accountId, next.campaignId), serialized);
      } catch {
        // The active draft remains usable when storage is disabled.
      }
      setDraft(next);
    },
    [accountId, key],
  );
  return { draft, current, update };
}
