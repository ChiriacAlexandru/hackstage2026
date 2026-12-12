import { AUTH_API_BASE_URL } from '@/config/app';
import { ApiError, http } from './client';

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

export interface AuthUser { id: string; email: string; role: 'brand' | 'creator'; displayName: string; emailVerified: boolean }
export async function authHttp<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${AUTH_API_BASE_URL}${path}`, {
      ...init, credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
  } catch (error) {
    if (init?.signal?.aborted) throw error;
    throw new ApiError('Conexiunea cu serverul s-a întrerupt. Verifică dacă aplicația rulează și încearcă din nou.');
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => {
    throw new ApiError('Serverul nu a răspuns corect. Verifică dacă backend-ul rulează.', res.status);
  });
  if (res.status === 404 && body.message?.startsWith?.('Cannot ')) throw new ApiError('Funcția nu este disponibilă încă.', 404);
  if (!res.ok) throw new ApiError(Array.isArray(body.message) ? body.message.join(' ') : body.message || 'Cererea a eșuat.', res.status, body.fieldErrors);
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
export const getMe = () => authHttp<AuthUser>('/auth/me');
export const logoutSession = () => post<void>('/auth/logout', {});

export async function submitContactInquiry(input: ContactInput): Promise<void> {
  return http('/support/contact', { method: 'POST', body: JSON.stringify(input) });
}
