import { API_BASE_URL } from '@/config/app';

export const labels = {
  invited: 'Invitații', in_progress: 'În lucru', in_review: 'De verificat',
  revision: 'Modificări cerute', completed: 'Finalizate', declined: 'Refuzate', cancelled: 'Retrase',
};
export type Stage = keyof typeof labels;
export type Collaboration = {
  id: string; campaignId: string; campaign: string; creator: string; brand: string;
  service: string; fee: number; deadline: string; platform: string; brief: string;
  status: Stage; delivery?: string; feedback?: string;
};
export type CreatorOption = { id: string; name: string; username: string };

export async function collabApi<T>(path = '', method = 'GET', body?: object): Promise<T> {
  const response = await fetch(API_BASE_URL + '/collaborations' + path, {
    method, credentials: 'include', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) {
    const message = result.message;
    throw new Error(Array.isArray(message) ? message.join(' ') : message || 'Cererea a eșuat.');
  }
  return result;
}
export const getCollaborations = () => collabApi<Collaboration[]>();
