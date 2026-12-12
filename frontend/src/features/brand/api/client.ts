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

