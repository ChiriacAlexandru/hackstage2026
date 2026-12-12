/** Configurare centrală. Numele platformei NU este inventat: se setează prin VITE_APP_NAME (DESIGN §9). */
export const APP_NAME: string = import.meta.env.VITE_APP_NAME || 'Marketplace';
export const BRAND_STUDIO_PATH = '/brand/ai-studio';

export const accountHome = (role: 'brand' | 'creator') =>
  role === 'brand' ? BRAND_STUDIO_PATH : '/creator/dashboard';

/** URL de bază pentru API-ul real; suportă atât VITE_API_BASE_URL cât și VITE_API_URL. */
export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '/api';

export const ROUTER_MODE: 'hash' | 'browser' =
  import.meta.env.VITE_ROUTER === 'hash' ? 'hash' : 'browser';

export const fmtMoney = (v: number) =>
  new Intl.NumberFormat('ro-RO', {
    style: 'currency',
    currency: 'RON',
    minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(v);

export const fmtNum = (v: number) =>
  new Intl.NumberFormat('ro-RO', {
    notation: v >= 10000 ? 'compact' : 'standard',
    maximumFractionDigits: 1,
  }).format(v);

export const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat('ro-RO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso + (iso.length === 10 ? 'T12:00:00' : '')));

export const fmtDateTime = (iso: string) =>
  new Intl.DateTimeFormat('ro-RO', {
    hour: '2-digit',
    minute: '2-digit',
    day: 'numeric',
    month: 'short',
  }).format(new Date(iso));

/** API authentication uses the same server unless explicitly overridden. */
export const AUTH_API_BASE_URL = import.meta.env.VITE_AUTH_API_URL || API_BASE_URL;
