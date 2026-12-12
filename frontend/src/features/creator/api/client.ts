import { authHttp as get } from '@/features/public/api/auth';
import type { AppNotification } from '@/core/notifications';
import type * as T from './types';

const send = <V = any,>(method: string, path: string, body: unknown) =>
  get<V>(path, { method, body: JSON.stringify(body) });

export const creatorApi = {
  getProfile: () => get<T.CreatorProfile>('/creator/profile'),
  updateProfile: (p: Partial<T.CreatorProfile>) =>
    send('PATCH', '/creator/profile', p),
  completeOnboarding: (data: Record<string, unknown>) =>
    send('POST', '/creator/onboarding', data),

  getDashboard: () => get<T.DashboardSummary>('/creator/dashboard'),
  getSocialAccounts: () => get<T.SocialAccount[]>('/creator/social-accounts'),
  connectSocial: (platform: T.Platform) =>
    send('POST', `/creator/social-accounts/${platform}/connect`, {}),
  disconnectSocial: (id: string) =>
    send('DELETE', `/creator/social-accounts/${id}`, {}),

  getContentAnalysis: () => get<T.ContentAnalysis>('/creator/content-analysis'),
  rerunContentAnalysis: () =>
    send('POST', '/creator/content-analysis/run', {}),
  getAudience: () => get<T.AudienceData>('/creator/audience'),

  getDigitalTwin: () => get<T.DigitalTwin>('/creator/digital-twin'),
  updateDigitalTwin: (d: Partial<T.DigitalTwin>) =>
    send('PATCH', '/creator/digital-twin', d),
  deleteDigitalTwin: (asset: 'image' | 'voice') =>
    send('DELETE', `/creator/digital-twin/${asset}`, {}),

  getServices: () => get<T.Service[]>('/creator/services'),
  saveService: (s: T.Service) =>
    send('PUT', `/creator/services/${s.id}`, s),

  getRequests: () => get<T.CollabRequest[]>('/creator/requests'),
  respondRequest: (id: string, decision: 'accepted' | 'declined', note?: string) =>
    send('POST', `/creator/requests/${id}/respond`, { decision, note }),
  getCollaborations: () => get<T.Collaboration[]>('/creator/collaborations'),
  submitCollaborationForReview: (id: string) =>
    send('POST', `/creator/collaborations/${id}/submit`, {}),

  getLicenses: () => get<T.License[]>('/creator/licenses'),
  giveLicenseConsent: (id: string, consent: { image: boolean; voice: boolean; terms: boolean }) =>
    send('POST', `/creator/licenses/${id}/consent`, consent),
  revokeLicense: (id: string) =>
    send('POST', `/creator/licenses/${id}/revoke`, {}),

  getRestrictions: () => get<T.Restrictions>('/creator/restrictions'),
  saveRestrictions: (r: T.Restrictions) =>
    send('PUT', '/creator/restrictions', r),
  restrictionCategoryOptions: [
  'Jocuri de noroc / pariuri', 'Alcool', 'Tutun și vape', 'Politică', 'Crypto și investiții speculative', 'Suplimente pentru slăbit',
  'Credite rapide', 'Conținut pentru adulți', 'Arme', 'Religie', 'Fast-food', 'Fast-fashion',
],

  getApprovals: () => get<T.Approval[]>('/creator/approvals'),
  decideApproval: (id: string, decision: 'approve' | 'reject', reason?: string) =>
    send('POST', `/creator/approvals/${id}`, { decision, reason }),
  getCreatives: () => get<T.Creative[]>('/creator/creatives'),

  getConversations: () => get<T.Conversation[]>('/creator/conversations'),
  getMessages: (conversationId: string) =>
    get<T.Message[]>(`/creator/conversations/${conversationId}/messages`),
  sendMessage: (conversationId: string, text: string) =>
    send('POST', `/creator/conversations/${conversationId}/messages`, { text }),
  markConversationRead: (conversationId: string) =>
    send('POST', `/creator/conversations/${conversationId}/read`, {}),

  getEarnings: () => get<T.Earnings>('/creator/earnings'),
  requestWithdrawal: (amount: number) =>
    send('POST', '/creator/earnings/withdrawals', { amount }),

  getSettings: () => get<T.AccountSettings>('/creator/settings'),
  saveSettings: (s: T.AccountSettings) =>
    send('PUT', '/creator/settings', s),

  getNotifications: () => get<AppNotification[]>('/creator/notifications'),
  markNotificationRead: (id: string) =>
    send('POST', `/creator/notifications/${id}/read`, {}),
  markAllNotificationsRead: () =>
    send('POST', '/creator/notifications/read-all', {}),
};
