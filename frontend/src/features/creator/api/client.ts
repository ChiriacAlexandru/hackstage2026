import { authHttp } from '@/features/public/api/auth';
/**
 * Stratul de acces la date pentru Creator Dashboard.
 * - VITE_USE_MOCK=true  → răspunsuri din demoStore centralizat (sincronizat cu Brand & Public)
 * - VITE_USE_MOCK=false → cereri reale către `${API_BASE_URL}/creator/...`
 */
import { API_BASE_URL, USE_MOCK } from '@/config/app';
import { demoStore, type AppNotification } from '@/core/demoStore';
import type * as T from './types';
import * as mock from './mock/data';

const delay = <V,>(v: V, ms = 260) => new Promise<V>((r) => setTimeout(() => r(structuredClone(v)), ms));

async function http<V>(path: string, init?: RequestInit): Promise<V> {
  const res = await fetch(`${API_BASE_URL}${path}`, { credentials: 'include', headers: { 'Content-Type': 'application/json' }, ...init });
  if (!res.ok) throw new Error(`Cererea a eșuat (${res.status}).`);
  return res.status === 204 ? (undefined as V) : res.json();
}

const get = <V,>(path: string, demo: () => V) => (USE_MOCK ? delay(demo()) : http<V>(path));
const send = <V,>(method: string, path: string, body: unknown, demo: () => V) =>
  USE_MOCK ? delay(demo(), 320) : http<V>(path, { method, body: JSON.stringify(body) });

export const creatorApi = {
  getProfile: () => get<T.CreatorProfile>('/creator/profile', () => demoStore.getSnapshot().creatorProfile),
  updateProfile: (p: Partial<T.CreatorProfile>) =>
    send('PATCH', '/creator/profile', p, () => demoStore.updateCreatorProfile(p)),
  completeOnboarding: (data: Parameters<typeof demoStore.completeCreatorOnboarding>[0]) =>
    send('POST', '/creator/onboarding', data, () => {
      demoStore.completeCreatorOnboarding(data);
      return { ok: true };
    }),

  getDashboard: () => get<T.DashboardSummary>('/creator/dashboard', () => demoStore.getCreatorDashboard()),
  getSocialAccounts: () => get<T.SocialAccount[]>('/creator/social-accounts', () => demoStore.getSnapshot().socialAccounts),
  connectSocial: (platform: T.Platform) =>
    send('POST', `/creator/social-accounts/${platform}/connect`, {}, () => {
      demoStore.connectSocial(platform);
      return { ok: true };
    }),
  disconnectSocial: (id: string) =>
    send('DELETE', `/creator/social-accounts/${id}`, {}, () => {
      demoStore.disconnectSocial(id);
      return { ok: true };
    }),

  getContentAnalysis: () => get<T.ContentAnalysis>('/creator/content-analysis', () => demoStore.getSnapshot().contentAnalysis),
  rerunContentAnalysis: () =>
    send('POST', '/creator/content-analysis/run', {}, () => {
      demoStore.rerunContentAnalysis();
      return { ok: true };
    }),
  getAudience: () => get<T.AudienceData>('/creator/audience', () => demoStore.getSnapshot().audience),

  getDigitalTwin: () => get<T.DigitalTwin>('/creator/digital-twin', () => demoStore.getSnapshot().digitalTwin),
  updateDigitalTwin: (d: Partial<T.DigitalTwin>) =>
    send('PATCH', '/creator/digital-twin', d, () => demoStore.updateDigitalTwin(d)),
  deleteDigitalTwin: (asset: 'image' | 'voice') =>
    send('DELETE', `/creator/digital-twin/${asset}`, {}, () => {
      demoStore.deleteDigitalTwin(asset);
      return { ok: true };
    }),

  getServices: () => authHttp<T.Service[]>('/creator/services'),
  saveService: (s: T.Service) => authHttp<T.Service>('/creator/services/'+encodeURIComponent(s.id),{method:'PUT',body:JSON.stringify(s)}),
  deleteService: (id: string) => authHttp('/creator/services/'+encodeURIComponent(id),{method:'DELETE',body:'{}'}),

  getRequests: () => get<T.CollabRequest[]>('/creator/requests', () => demoStore.getSnapshot().creatorRequests),
  respondRequest: (id: string, decision: 'accepted' | 'declined', note?: string) =>
    send('POST', `/creator/requests/${id}/respond`, { decision, note }, () => {
      demoStore.respondRequest(id, decision, note);
      return { ok: true };
    }),
  getCollaborations: () => get<T.Collaboration[]>('/creator/collaborations', () => demoStore.getSnapshot().creatorCollaborations),
  submitCollaborationForReview: (id: string) =>
    send('POST', `/creator/collaborations/${id}/submit`, {}, () => {
      demoStore.submitCollaborationForReview(id);
      return { ok: true };
    }),

  getLicenses: () => get<T.License[]>('/creator/licenses', () => demoStore.getSnapshot().creatorLicenses),
  giveLicenseConsent: (id: string, consent: { image: boolean; voice: boolean; terms: boolean }) =>
    send('POST', `/creator/licenses/${id}/consent`, consent, () => {
      demoStore.giveLicenseConsent(id);
      return { ok: true };
    }),
  revokeLicense: (id: string) =>
    send('POST', `/creator/licenses/${id}/revoke`, {}, () => {
      demoStore.revokeLicense(id);
      return { ok: true };
    }),

  getRestrictions: () => get<T.Restrictions>('/creator/restrictions', () => demoStore.getSnapshot().creatorRestrictions),
  saveRestrictions: (r: T.Restrictions) =>
    send('PUT', '/creator/restrictions', r, () => demoStore.saveRestrictions(r)),
  restrictionCategoryOptions: mock.restrictionCategoryOptions,

  getApprovals: () => get<T.Approval[]>('/creator/approvals', () => demoStore.getCreatorApprovals()),
  decideApproval: (id: string, decision: 'approve' | 'reject', reason?: string) =>
    send('POST', `/creator/approvals/${id}`, { decision, reason }, () => {
      demoStore.decideApproval(id, decision, reason);
      return { ok: true };
    }),
  getCreatives: () => get<T.Creative[]>('/creator/creatives', () => demoStore.getSnapshot().creatorHistory),

  getConversations: () => get<T.Conversation[]>('/creator/conversations', () => demoStore.getCreatorConversations()),
  getMessages: (conversationId: string) =>
    get<T.Message[]>(`/creator/conversations/${conversationId}/messages`, () =>
      demoStore.getSnapshot().messages.filter((m) => m.conversationId === conversationId),
    ),
  sendMessage: (conversationId: string, text: string) =>
    send('POST', `/creator/conversations/${conversationId}/messages`, { text }, () =>
      demoStore.sendCreatorMessage(conversationId, text),
    ),
  markConversationRead: (conversationId: string) =>
    send('POST', `/creator/conversations/${conversationId}/read`, {}, () => {
      demoStore.markCreatorConversationRead(conversationId);
      return { ok: true };
    }),

  getEarnings: () => get<T.Earnings>('/creator/earnings', () => demoStore.getSnapshot().creatorEarnings),
  requestWithdrawal: (amount: number) =>
    send('POST', '/creator/earnings/withdrawals', { amount }, () => {
      demoStore.requestWithdrawal(amount);
      return { ok: true };
    }),

  getSettings: () => get<T.AccountSettings>('/creator/settings', () => demoStore.getSnapshot().creatorSettings),
  saveSettings: (s: T.AccountSettings) =>
    send('PUT', '/creator/settings', s, () => demoStore.saveCreatorSettings(s)),

  getNotifications: () => get<AppNotification[]>('/creator/notifications', () => demoStore.getNotifications('creator')),
  markNotificationRead: (id: string) =>
    send('POST', `/creator/notifications/${id}/read`, {}, () => {
      demoStore.markNotificationRead(id);
      return { ok: true };
    }),
  markAllNotificationsRead: () =>
    send('POST', '/creator/notifications/read-all', {}, () => {
      demoStore.markAllNotificationsRead('creator');
      return { ok: true };
    }),
};
