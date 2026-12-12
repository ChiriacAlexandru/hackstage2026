/** Configurare centrală. Numele platformei NU este inventat: se setează prin VITE_APP_NAME (DESIGN §9). */
export const APP_NAME: string = import.meta.env.VITE_APP_NAME || 'Marketplace';

/** URL de bază pentru API-ul real; suportă atât VITE_API_BASE_URL cât și VITE_API_URL. */
export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '/api';

/** Datele mock sunt separate de API și se activează explicit (DESIGN §9). */
export const USE_MOCK: boolean =
  (import.meta.env.VITE_USE_MOCK ?? 'true') !== 'false' && !import.meta.env.VITE_API_URL;

export const ROUTER_MODE: 'hash' | 'browser' =
  import.meta.env.VITE_ROUTER === 'hash' ? 'hash' : 'browser';

/** Costuri și parametri comerciali centralizați (valori demo configurabile). */
export const MESSAGE_COST_CREDITS = 5;
export const AI_VIDEO_COST_CREDITS = 15;
export const AI_STATIC_COST_CREDITS = 8;
export const AI_MATCHING_COST_CREDITS = 3;
export const PLATFORM_COMMISSION_RATE = 15;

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

/** Auth always uses the real backend; other domains keep their own mock switch. */
export const AUTH_API_BASE_URL = import.meta.env.VITE_AUTH_API_URL || "/api";
