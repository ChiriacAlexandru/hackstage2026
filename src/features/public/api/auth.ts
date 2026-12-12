/**
 * Autentificare și contact. Fără backend, funcțiile simulează răspunsuri (DEMO) prin demoStore.
 */
import { USE_MOCK } from '@/config/app';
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
export interface AuthResult { userId: string; accountType: 'brand' | 'creator'; demo: boolean }
export interface ContactInput {
  name: string;
  email: string;
  organization?: string;
  subject: string;
  message: string;
}

export async function login(input: LoginInput): Promise<AuthResult> {
  if (!USE_MOCK) return http('/auth/login', { method: 'POST', body: JSON.stringify(input) });
  await delay(450);
  if (input.password === 'gresit') throw new ApiError('Email sau parolă incorecte.', 401);
  return { userId: 'demo_user', accountType: input.email.includes('brand') ? 'brand' : 'creator', demo: true };
}

export async function registerBrand(input: BrandRegistration): Promise<AuthResult> {
  if (!USE_MOCK) return http('/auth/register/brand', { method: 'POST', body: JSON.stringify(input) });
  await delay(500);
  if (input.email.endsWith('@exista.ro')) throw new ApiError('Datele nu sunt valide.', 409, { email: 'Există deja un cont cu acest email.' });
  demoStore.completeBrandOnboarding({
    companyName: input.companyName,
    industry: input.industry,
    website: input.website,
  });
  const currentCompany = demoStore.getSnapshot().company;
  demoStore.saveCompany({
    ...currentCompany,
    name: input.companyName,
    contactName: input.contactName,
    contactEmail: input.email,
    industry: input.industry,
    website: input.website || currentCompany.website,
  });
  return { userId: 'demo_brand', accountType: 'brand', demo: true };
}

export async function registerCreator(input: CreatorRegistration): Promise<AuthResult> {
  if (!USE_MOCK) return http('/auth/register/creator', { method: 'POST', body: JSON.stringify(input) });
  await delay(500);
  demoStore.updateCreatorProfile({
    displayName: input.displayName,
    handle: `@${input.username.replace(/^@/, '')}`,
    publicUrl: `/@${input.username.replace(/^@/, '')}`,
  });
  return { userId: 'demo_creator', accountType: 'creator', demo: true };
}

export async function requestPasswordReset(email: string): Promise<void> {
  if (!USE_MOCK) return http('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
  await delay(450);
}

export async function resetPassword(token: string, password: string): Promise<void> {
  if (!USE_MOCK) return http('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) });
  await delay(450);
}

export async function submitContactInquiry(input: ContactInput): Promise<void> {
  if (!USE_MOCK) return http('/support/contact', { method: 'POST', body: JSON.stringify(input) });
  await delay(400);
  demoStore.submitContactInquiry(input);
}
