import { authHttp } from '@/features/public/api/auth';
import { AUTH_API_BASE_URL } from '@/config/app';
import type { AdvertisementScript } from '../../../../../backend/src/ai-studio/schemas/advertisement-script.schema';
export type { AdvertisementScript };
export interface Eligibility {
  allowed: boolean;
  reason: string | null;
  message: string | null;
  collaborationId: string | null;
  influencerId: string | null;
  approvalRequested?: boolean;
  rejectionReason?: string | null;
}
export interface VideoJob {
  reviewStatus?: 'pending' | 'approved' | 'rejected';
  id: string;
  status: 'PENDING' | 'PREPARING' | 'RENDERING' | 'READY' | 'FAILED';
  stage?:
    'QUEUED' | 'PREPARING' | 'VOICE' | 'IMAGE' | 'VIDEO' | 'FINALIZING' | 'COMPLETE' | 'FAILED';
  errorMessage: string | null;
}
export interface DashboardVideo extends VideoJob {
  campaign: string;
  creator: string;
}
export const videoFileUrl = (id: string, download = false) =>
  `${AUTH_API_BASE_URL}/ai-studio/videos/${id}/file${download ? '?download=1' : ''}`;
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
  videoReviews: () => authHttp<Array<{ id: string; campaign: string }>>('/ai-studio/video-reviews'),
  decideVideo: (id: string, decision: 'approved' | 'rejected') =>
    post<{ ok: boolean }>(`/ai-studio/video-reviews/${id}/${decision}`, {}),
  videos: () => authHttp<DashboardVideo[]>('/ai-studio/videos'),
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
  eligibility: (id: string, collaborationId: string, scriptVersion?: number) =>
    authHttp<Eligibility>(
      `/ai-studio/scripts/${id}/video-eligibility?${new URLSearchParams({
        collaborationId,
        ...(scriptVersion !== undefined && { scriptVersion: String(scriptVersion) }),
      })}`,
    ),
  requestApproval: (id: string, collaborationId: string, scriptVersion: number) =>
    post<Eligibility>(`/ai-studio/scripts/${id}/request-approval`, {
      collaborationId,
      scriptVersion,
    }),
  video: (id: string, collaborationId: string, scriptVersion: number) =>
    post<VideoJob>(`/ai-studio/scripts/${id}/generate-video`, { collaborationId, scriptVersion }),
  videoStatus: (id: string, collaborationId: string, scriptVersion: number) =>
    authHttp<{ job: VideoJob | null }>(
      `/ai-studio/scripts/${id}/video?${new URLSearchParams({ collaborationId, scriptVersion: String(scriptVersion) })}`,
    ),
  audio: (id: string, collaborationId: string, scriptVersion: number) =>
    post<{ audioBase64: string }>(`/ai-studio/scripts/${id}/generate-audio`, {
      collaborationId,
      scriptVersion,
    }),
};
export const statusLabel: Record<ScriptStatus, string> = {
  PENDING: 'În așteptare',
  GENERATING: 'Se generează…',
  READY: 'Generat',
  EDITED: 'Modificat',
  OUTDATED: 'Necesită actualizare',
  FAILED: 'Eroare',
};
