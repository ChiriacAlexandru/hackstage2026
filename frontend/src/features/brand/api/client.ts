import { authHttp as get } from '@/features/public/api/auth';
import type { AppNotification } from '@/core/notifications';
import type * as T from './types';

const send = <V = any,>(method: string, path: string, body: unknown) =>
  get<V>(path, { method, body: JSON.stringify(body) });

export const brandApi = {
  completeOnboarding: (data: Record<string, unknown>) =>
    send('POST', '/brand/onboarding', data),

  getDashboard: () => get<T.BrandDashboardSummary>('/brand/dashboard'),

  getInfluencers: () => get<T.BrandInfluencer[]>('/brand/influencers'),
  toggleFavorite: (id: string) =>
    send('POST', `/brand/favorites/${id}`, {}),

  getProducts: () => get<T.BrandProduct[]>('/brand/products'),
  saveProduct: (p: T.BrandProduct) =>
    send('POST','/products',p),
  deleteProduct: (id: string) =>
    send('DELETE', `/brand/products/${id}`, {}),

  getCampaigns: () => get<T.BrandCampaign[]>('/brand/campaigns'),
  getCampaign: (id: string) =>
    get<T.BrandCampaign | null>(`/brand/campaigns/${id}`),
  createCampaign: (c: Omit<T.BrandCampaign, 'id' | 'spent' | 'metrics'>) =>
    send('POST', '/brand/campaigns', c),
  updateCampaignStatus: (id: string, status: T.CampaignStatus) =>
    send('PATCH', `/brand/campaigns/${id}`, { status }),

  getCreatives: () => get<T.BrandCreative[]>('/brand/creatives'),
  generateCreative: (input: Omit<T.BrandCreative, 'id' | 'status' | 'createdAt' | 'updatedAt'>) =>
    send('POST', '/brand/creatives', input),
  publishCreative: (id: string) =>
    send('POST', `/brand/creatives/${id}/publish`, {}),

  getCollaborations: () => get<T.BrandCollaboration[]>('/brand/collaborations'),
  createCollaborationOffer: (input: Record<string, unknown>) =>
    send('POST', '/brand/collaborations', input),
  updateCollaboration: (id: string, patch: Partial<T.BrandCollaboration>) =>
    send('PATCH', `/brand/collaborations/${id}`, patch),

  getLicenses: () => get<T.BrandLicense[]>('/brand/licenses'),
  requestLicense: (input: Record<string, unknown>) =>
    send('POST', '/brand/licenses', input),
  renewLicense: (id: string) =>
    send('POST', `/brand/licenses/${id}/renew`, {}),

  getConversations: () => get<T.BrandConversation[]>('/brand/conversations'),
  getMessages: (conversationId: string) =>
    get<T.BrandMessage[]>(`/brand/conversations/${conversationId}/messages`),
  startOrOpenConversation: (input: Record<string, unknown>) =>
    send('POST', '/brand/conversations', input),
  sendMessage: (conversationId: string, text: string) =>
    send('POST', `/brand/conversations/${conversationId}/messages`, { text }),
  markConversationRead: (conversationId: string) =>
    send('POST', `/brand/conversations/${conversationId}/read`, {}),

  rerunMatching: (productId: string, brief: string) =>
    send('POST', '/brand/matching', { productId, brief }),

  getCredits: () => get<T.BrandCreditsData>('/brand/credits'),
  buyCredits: (packId: string) =>
    send('POST', '/brand/credits/purchase', { packId }),

  getInvoices: () => get<T.BrandInvoice[]>('/brand/invoices'),

  getCompany: () => get<T.BrandCompany>('/brand/settings'),
  saveCompany: (c: T.BrandCompany) =>
    send('PUT', '/brand/settings', c),

  getNotifications: () => get<AppNotification[]>('/brand/notifications'),
  markNotificationRead: (id: string) =>
    send('POST', `/brand/notifications/${id}/read`, {}),
  markAllNotificationsRead: () =>
    send('POST', '/brand/notifications/read-all', {}),
};
