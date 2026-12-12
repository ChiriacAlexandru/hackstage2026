import { authHttp } from '@/features/public/api/auth';
/**
 * Stratul de acces la date pentru Brand Dashboard.
 * - VITE_USE_MOCK=true  → răspunsuri din demoStore centralizat (sincronizat cu Creator & Public)
 * - VITE_USE_MOCK=false → cereri reale către `${API_BASE_URL}/brand/...`
 */
import { API_BASE_URL, USE_MOCK } from '@/config/app';
import { demoStore, type AppNotification } from '@/core/demoStore';
import type * as T from './types';

const delay = <V,>(v: V, ms = 260) => new Promise<V>((r) => setTimeout(() => r(structuredClone(v)), ms));

async function http<V>(path: string, init?: RequestInit): Promise<V> {
  const res = await fetch(`${API_BASE_URL}${path}`, { credentials: 'include', headers: { 'Content-Type': 'application/json' }, ...init });
  if (!res.ok) throw new Error(`Cererea a eșuat (${res.status}).`);
  return res.status === 204 ? (undefined as V) : res.json();
}

const get = <V,>(path: string, demo: () => V) => (USE_MOCK ? delay(demo()) : http<V>(path));
const send = <V,>(method: string, path: string, body: unknown, demo: () => V) =>
  USE_MOCK ? delay(demo(), 320) : http<V>(path, { method, body: JSON.stringify(body) });

export const brandApi = {
  completeOnboarding: (data: Parameters<typeof demoStore.completeBrandOnboarding>[0]) =>
    authHttp<T.BrandCompany>('/brand/settings').then(current => authHttp<T.BrandCompany>('/brand/settings', {
      method:'PUT',body:JSON.stringify({...current,name:data.companyName,industry:data.industry,website:data.website||'',targetAudience:data.targetAudience||current.targetAudience,cui:data.cui||current.cui})
    })),

  getDashboard: () => get<T.BrandDashboardSummary>('/brand/dashboard', () => demoStore.getBrandDashboard()),

  getInfluencers: () => authHttp<T.BrandInfluencer[]>('/brand/influencers'),
  toggleFavorite: (id: string) =>
    send('POST', `/brand/favorites/${id}`, {}, () => ({ favorite: demoStore.toggleFavorite(id) })),

  // Products and campaigns use PostgreSQL even while other domains remain demo.
  getProducts: () => authHttp<T.BrandProduct[]>('/brand/products'),
  saveProduct: (p: T.BrandProduct) => {
    const {id, ...body} = p;
    return authHttp<T.BrandProduct>(id ? `/brand/products/${id}` : '/brand/products', {method:id?'PUT':'POST',body:JSON.stringify(body)});
  },
  deleteProduct: (id: string) => authHttp<{ok:boolean}>(`/brand/products/${id}`, {method:'DELETE'}),
  getCampaigns: () => authHttp<T.BrandCampaign[]>('/brand/campaigns'),
  getCampaign: (id: string) => authHttp<T.BrandCampaign>(`/brand/campaigns/${id}`),
  createCampaign: (c: Omit<T.BrandCampaign, 'id' | 'spent' | 'metrics'>, key: string) => {
    const {productName: _productName, creators, ...fields} = c;
    return authHttp<T.BrandCampaign>('/brand/campaigns', {method:'POST',headers:{'Idempotency-Key':key},body:JSON.stringify({...fields,creators:creators.map(({id,role,fee})=>({id,role,fee}))})});
  },
  editDraft: (id: string, c: Omit<T.BrandCampaign, 'id' | 'spent' | 'metrics'>) => {
    const {productId: _productId, productName: _productName, creators: _creators, ...fields} = c;
    return authHttp<T.BrandCampaign>(`/brand/campaigns/${id}`, {method:'PATCH', body:JSON.stringify(fields)});
  },
  updateCampaignStatus: (id: string, status: T.CampaignStatus) => authHttp<T.BrandCampaign>(`/brand/campaigns/${id}`, {method:'PATCH',body:JSON.stringify({status})}),

  getCreatives: () => get<T.BrandCreative[]>('/brand/creatives', () => demoStore.getBrandCreatives()),
  generateCreative: (input: Omit<T.BrandCreative, 'id' | 'status' | 'createdAt' | 'updatedAt'>) =>
    send('POST', '/brand/creatives', input, () => demoStore.generateCreative(input)),
  publishCreative: (id: string) =>
    send('POST', `/brand/creatives/${id}/publish`, {}, () => {
      demoStore.publishCreative(id);
      return { ok: true };
    }),

  getCollaborations: () => get<T.BrandCollaboration[]>('/brand/collaborations', () => demoStore.getSnapshot().brandCollaborations),
  createCollaborationOffer: (input: Parameters<typeof demoStore.createCollaborationOffer>[0]) =>
    send('POST', '/brand/collaborations', input, () => demoStore.createCollaborationOffer(input)),
  updateCollaboration: (id: string, patch: Partial<T.BrandCollaboration>) =>
    send('PATCH', `/brand/collaborations/${id}`, patch, () => {
      demoStore.updateCollaboration(id, patch);
      return { ok: true };
    }),

  getLicenses: () => get<T.BrandLicense[]>('/brand/licenses', () => demoStore.getSnapshot().brandLicenses),
  requestLicense: (input: Parameters<typeof demoStore.requestLicense>[0]) =>
    send('POST', '/brand/licenses', input, () => demoStore.requestLicense(input)),
  renewLicense: (id: string) =>
    send('POST', `/brand/licenses/${id}/renew`, {}, () => {
      demoStore.renewLicense(id);
      return { ok: true };
    }),

  getConversations: () => get<T.BrandConversation[]>('/brand/conversations', () => demoStore.getBrandConversations()),
  getMessages: (conversationId: string) =>
    get<T.BrandMessage[]>(`/brand/conversations/${conversationId}/messages`, () =>
      demoStore.getSnapshot().messages.filter((m) => m.conversationId === conversationId),
    ),
  startOrOpenConversation: (input: Parameters<typeof demoStore.startOrOpenConversation>[0]) =>
    send('POST', '/brand/conversations', input, () => demoStore.startOrOpenConversation(input)),
  sendMessage: (conversationId: string, text: string) =>
    send('POST', `/brand/conversations/${conversationId}/messages`, { text }, () =>
      demoStore.sendBrandMessage(conversationId, text),
    ),
  markConversationRead: (conversationId: string) =>
    send('POST', `/brand/conversations/${conversationId}/read`, {}, () => {
      demoStore.markBrandConversationRead(conversationId);
      return { ok: true };
    }),

  rerunMatching: (productId: string, brief: string) =>
    send('POST', '/brand/matching', { productId, brief }, () => demoStore.rerunMatching(productId, brief)),

  getCredits: () => authHttp<T.BrandCreditsData>('/brand/credits'),
  buyCredits: (packId: string, requestId: string) => authHttp<T.BrandCreditsData>('/brand/credits/purchase', {method:'POST',body:JSON.stringify({packId,requestId})}),

  getInvoices: () => get<T.BrandInvoice[]>('/brand/invoices', () => demoStore.getSnapshot().invoices),

  getCompany: () => authHttp<T.BrandCompany>('/brand/settings'),
  saveCompany: (c: T.BrandCompany) =>
    authHttp<T.BrandCompany>('/brand/settings', {method:'PUT',body:JSON.stringify(c)}),

  getNotifications: () => get<AppNotification[]>('/brand/notifications', () => demoStore.getNotifications('brand')),
  markNotificationRead: (id: string) =>
    send('POST', `/brand/notifications/${id}/read`, {}, () => {
      demoStore.markNotificationRead(id);
      return { ok: true };
    }),
  markAllNotificationsRead: () =>
    send('POST', '/brand/notifications/read-all', {}, () => {
      demoStore.markAllNotificationsRead('brand');
      return { ok: true };
    }),
};
