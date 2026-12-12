import { authHttp } from '@/features/public/api/auth';
import type { AdvertisementScript } from '../../../../../backend/src/ai-studio/schemas/advertisement-script.schema';
export type { AdvertisementScript };
export interface Eligibility {
  allowed: boolean;
  reason: string | null;
  message: string | null;
  collaborationId: string | null;
  influencerId: string | null;
}
export type ScriptStatus = 'PENDING' | 'GENERATING' | 'READY' | 'EDITED' | 'FAILED' | 'OUTDATED';
export interface ScriptSummary {
  id: string;
  campaignId: string;
  productId?: string;
  collaborationId: string | null;
  status: ScriptStatus;
  version: number;
  updatedAt?: string;
}
export interface ScriptDetail extends ScriptSummary {
  content: AdvertisementScript | null;
  originalGeneratedContent: AdvertisementScript | null;
  campaign: { id: string; name: string };
  product: { id: string; name: string; imageUrl: string };
  contextSnapshot: Record<string, unknown>;
  updatedAt: string;
  errorCode: string | null;
  model: string;
  inputTokens: number;
  outputTokens: number;
  videoGeneration: Eligibility;
}
export interface ScriptVersion {
  version: number;
  source: string;
  content: AdvertisementScript;
  createdAt: string;
  createdBy: string;
}
const post = <T>(path: string, body: unknown, key?: string) =>
  authHttp<T>(path, {
    method: 'POST',
    body: JSON.stringify(body),
    ...(key ? { headers: { 'Idempotency-Key': key } } : {}),
  });
export const studioApi = {
  summaries: () => authHttp<ScriptSummary[]>('/ai-studio/scripts'),
  list: (productId: string) =>
    authHttp<ScriptSummary[]>(`/ai-studio/products/${productId}/scripts`),
  get: (id: string) => authHttp<ScriptDetail>(`/ai-studio/scripts/${id}`),
  generate: (
    data: {
      campaignId: string;
      productId: string;
      collaborationId: string | null;
      additionalInstructions?: string;
    },
    key: string,
  ) => post<{ id: string }>('/ai-studio/scripts/generate', data, key),
  save: (id: string, expectedVersion: number, content: Partial<AdvertisementScript>) =>
    authHttp<ScriptDetail>(`/ai-studio/scripts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ expectedVersion, content }),
    }),
  regenerate: (
    id: string,
    expectedVersion: number,
    additionalInstructions: string,
    preserveManualChanges: boolean,
    key: string,
  ) =>
    post<{ id: string }>(
      `/ai-studio/scripts/${id}/regenerate`,
      { expectedVersion, additionalInstructions, preserveManualChanges },
      key,
    ),
  versions: (id: string) => authHttp<ScriptVersion[]>(`/ai-studio/scripts/${id}/versions`),
  restore: (id: string, version: number, expectedVersion: number) =>
    post<ScriptDetail>(`/ai-studio/scripts/${id}/versions/${version}/restore`, { expectedVersion }),
  eligibility: (id: string, collaborationId: string) =>
    authHttp<Eligibility>(
      `/ai-studio/scripts/${id}/video-eligibility?collaborationId=${encodeURIComponent(collaborationId)}`,
    ),
  video: (id: string, collaborationId: string, scriptVersion: number) =>
    post<never>(`/ai-studio/scripts/${id}/generate-video`, { collaborationId, scriptVersion }),
};
export const statusLabel: Record<ScriptStatus, string> = {
  PENDING: 'În așteptare',
  GENERATING: 'Se generează…',
  READY: 'Generat',
  EDITED: 'Modificat',
  OUTDATED: 'Necesită actualizare',
  FAILED: 'Eroare',
};
