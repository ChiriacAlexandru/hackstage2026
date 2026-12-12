import { authHttp } from '@/features/public/api/auth';
import type * as T from './types';

export const creatorApi = {
  getServices: () => authHttp<T.Service[]>('/creator/services'),
  saveService: (s: T.Service) => authHttp<T.Service>('/creator/services/'+encodeURIComponent(s.id),{method:'PUT',body:JSON.stringify(s)}),
  deleteService: (id: string) => authHttp('/creator/services/'+encodeURIComponent(id),{method:'DELETE',body:'{}'}),

  getRequests: () => authHttp<T.CollabRequest[]>('/creator/requests'),
  respondRequest: (id: string, decision: 'accepted' | 'declined', note?: string) => authHttp<{ok:boolean}>(`/creator/requests/${id}/respond`, {method:'POST',body:JSON.stringify({decision,note})}),
  getLicenses: () => authHttp<T.License[]>('/creator/licenses'),
  giveLicenseConsent: (id: string, consent: {image:boolean;voice:boolean;terms:boolean}) => authHttp<{ok:boolean}>(`/creator/licenses/${id}/consent`, {method:'POST',body:JSON.stringify(consent)}),
  revokeLicense: (id: string) => authHttp<{ok:boolean}>(`/creator/licenses/${id}/revoke`, {method:'POST',body:'{}'}),
  getRestrictions: () => authHttp<T.Restrictions>('/creator/restrictions'),
  saveRestrictions: (r: T.Restrictions) => authHttp<T.Restrictions>('/creator/restrictions',{method:'PUT',body:JSON.stringify(r)}),
  restrictionCategoryOptions: [
  'Jocuri de noroc / pariuri', 'Alcool', 'Tutun și vape', 'Politică', 'Crypto și investiții speculative', 'Suplimente pentru slăbit',
  'Credite rapide', 'Conținut pentru adulți', 'Arme', 'Religie', 'Fast-food', 'Fast-fashion',
],
  getApprovals: () => authHttp<T.Approval[]>('/creator/approvals'),
  decideApproval: (id: string, decision: 'approve'|'reject', reason?:string, version?:number) => authHttp<{ok:boolean}>(`/creator/approvals/${id}`,{method:'POST',body:JSON.stringify({decision,reason,version})}),
};
