import type { BrandCompany } from '@/features/brand/api/types';
/**
 * Autentificare și contact. Fără backend, funcțiile simulează răspunsuri (DEMO) prin demoStore.
 */
import { AUTH_API_BASE_URL, USE_MOCK } from '@/config/app';
import { demoStore } from '@/core/demoStore';
import { ApiError, http } from './client';
import { delay } from '../mocks/delay';

export interface LoginInput { email: string; password: string; remember: boolean }
export interface BrandRegistration {
  companyName: string; contactName: string; email: string; password: string;
  industry: string; website?: string; acceptTerms: boolean; marketing: boolean;
}
export interface CreatorRegistration {
  displayName: string; username: string; email: string; password: string;
  mainPlatform: string; category: string; acceptTerms: boolean; isAdult: boolean;
}
export interface AuthResult { userId: string; accountType: 'brand' | 'creator'; demo: boolean; emailSent?: boolean; requiresVerification?: boolean }
export interface ContactInput {
  name: string;
  email: string;
  organization?: string;
  subject: string;
  message: string;
}

export type AccountProfile =
  | { role: 'creator'; username: string; mainPlatform: string; category: string }
  | { role: 'brand'; companyName: string; contactName: string; industry: string; website: string | null };

export interface ProfileDetails extends Partial<BrandCompany> {
  languages?: string; location?: string; bio?: string; categories?: string[];
  messagePriceCredits?: number; published?: boolean;
}

export interface AuthUser { avatar?: string; details: ProfileDetails; id: string; email: string; role: 'brand' | 'creator'; displayName: string; emailVerified: boolean; profile: AccountProfile }
export async function authHttp<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(AUTH_API_BASE_URL + path, {
      ...init, credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
  } catch (error) {
    if (init?.signal?.aborted) throw error;
    throw new ApiError('Conexiunea cu serverul a eșuat. Încearcă din nou.');
  }
  if (response.status === 204) return undefined as T;
  const body = await response.json().catch(() => {
    throw new ApiError('Serverul nu a răspuns în formatul așteptat.', response.status);
  });
  if (!response.ok) {
    const message = Array.isArray(body?.message) ? body.message.join(' ') : body?.message;
    throw new ApiError(message || 'Cererea a eșuat.', response.status, body?.fieldErrors);
  }
  return body;
}
const post = <T,>(path: string, data: unknown) => authHttp<T>(path, {method: 'POST', body: JSON.stringify(data)});
export const login = (input: LoginInput) => post<AuthResult>('/auth/login', input);
export const registerBrand = (input: BrandRegistration) => post<AuthResult>('/auth/register/brand', input);
export const registerCreator = (input: CreatorRegistration) => post<AuthResult>('/auth/register/creator', input);
export const requestPasswordReset = (email: string) => post<void>('/auth/forgot-password', {email});
export const resetPassword = (token: string, password: string) => post<void>('/auth/reset-password', {token,password});
export const verifyEmail = (token: string) => post<{message:string}>('/auth/verify-email', {token});
export const resendVerification = (email: string) => post<void>('/auth/resend-verification', {email});
export const saveProfile = (role: 'brand'|'creator', data: unknown) => post('/profiles/' + role, data);
export const getMe = () => authHttp<AuthUser>('/auth/me');
export const logoutSession = () => post<void>('/auth/logout', {});

export async function submitContactInquiry(input: ContactInput): Promise<void> {
  if (!USE_MOCK) return http('/support/contact', { method: 'POST', body: JSON.stringify(input) });
  await delay(400);
  demoStore.submitContactInquiry(input);
}
