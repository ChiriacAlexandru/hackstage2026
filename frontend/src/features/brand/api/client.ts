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
  if (!res.ok) {
    const body = await res.json().catch(() => undefined);
    const message = Array.isArray(body?.message) ? body.message.join(' ') : body?.message;
    throw new Error(typeof message === 'string' ? message : 'Cererea a eșuat (' + res.status + ').');
  }
  return res.status === 204 ? (undefined as V) : res.json();
}

const get = <V,>(path: string, demo: () => V) => (USE_MOCK ? delay(demo()) : http<V>(path));
const send = <V,>(method: string, path: string, body: unknown, demo: () => V) =>
  USE_MOCK ? delay(demo(), 320) : http<V>(path, { method, body: JSON.stringify(body) });

export const brandApi = {
  completeOnboarding: (data: Parameters<typeof demoStore.completeBrandOnboarding>[0]) =>
    send('POST', '/brand/onboarding', data, () => {
      demoStore.completeBrandOnboarding(data);
      return { ok: true };
    }),

  getDashboard: () => get<T.BrandDashboardSummary>('/brand/dashboard', () => demoStore.getBrandDashboard()),

  getInfluencers: () => get<T.BrandInfluencer[]>('/brand/influencers', () => demoStore.getBrandInfluencers()),
  toggleFavorite: (id: string) =>
    send('POST', `/brand/favorites/${id}`, {}, () => ({ favorite: demoStore.toggleFavorite(id) })),

  getProducts: () => get<T.BrandProduct[]>('/brand/products', () => demoStore.getSnapshot().products),
  saveProduct: (p: T.BrandProduct) =>
    send(
      demoStore.getSnapshot().products.some((x) => x.id === p.id) ? 'PUT' : 'POST',
      demoStore.getSnapshot().products.some((x) => x.id === p.id) ? `/brand/products/${p.id}` : '/brand/products',
      p,
      () => demoStore.saveProduct(p),
    ),
  deleteProduct: (id: string) =>
    send('DELETE', `/brand/products/${id}`, {}, () => {
      demoStore.deleteProduct(id);
      return { ok: true };
    }),

  getCampaigns: () => http<T.CampaignRecord[]>('/brand/campaigns'),
  getCampaign: (id: string) => http<T.CampaignRecord>('/brand/campaigns/' + encodeURIComponent(id)),
  createCampaign: (input: T.CampaignInput) =>
    http<T.CampaignRecord>('/brand/campaigns', { method: 'POST', body: JSON.stringify(input) }),
  updateCampaignStatus: (id: string, status: T.CampaignStatus) =>
    http<T.CampaignRecord>('/brand/campaigns/' + encodeURIComponent(id), {
      method: 'PATCH', body: JSON.stringify({ status }),
    }),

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

  getCredits: () => get<T.BrandCreditsData>('/brand/credits', () => demoStore.getSnapshot().creditsData),
  buyCredits: (packId: string) =>
    send('POST', '/brand/credits/purchase', { packId }, () => demoStore.buyCredits(packId)),

  getInvoices: () => get<T.BrandInvoice[]>('/brand/invoices', () => demoStore.getSnapshot().invoices),

  getCompany: () => get<T.BrandCompany>('/brand/settings', () => demoStore.getSnapshot().company),
  saveCompany: (c: T.BrandCompany) =>
    send('PUT', '/brand/settings', c, () => demoStore.saveCompany(c)),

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
