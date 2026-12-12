import { authHttp } from '@/features/public/api/auth';
import type * as T from './types';

export const brandApi = {
  completeOnboarding: (data: {companyName: string; industry: string; website?: string; targetAudience?: string; cui?: string}) =>
    authHttp<T.BrandCompany>('/brand/settings').then(current => authHttp<T.BrandCompany>('/brand/settings', {
      method:'PUT',body:JSON.stringify({...current,name:data.companyName,industry:data.industry,website:data.website||'',targetAudience:data.targetAudience||current.targetAudience,cui:data.cui||current.cui})
    })),

  getInfluencers: (context?: { productId: string; campaignId?: string; platform?: T.Platform }) => {
    const query = context && new URLSearchParams({ productId: context.productId });
    if (context?.campaignId) query?.set('campaignId', context.campaignId);
    if (context?.platform) query?.set('platform', context.platform);
    return authHttp<T.BrandInfluencer[]>(`/brand/influencers${query ? '?' + query : ''}`);
  },

  // Products and campaigns are persisted by the API.
  getProducts: () => authHttp<T.BrandProduct[]>('/brand/products'),
  saveProduct: (p: T.BrandProduct) => {
    const {id, ...body} = p;
    return authHttp<T.BrandProduct>(id ? `/brand/products/${id}` : '/brand/products', {method:id?'PUT':'POST',body:JSON.stringify(body)});
  },
  deleteProduct: (id: string) => authHttp<{ok:boolean}>(`/brand/products/${id}`, {method:'DELETE'}),
  getCampaigns: () => authHttp<T.BrandCampaign[]>('/brand/campaigns'),
  getCampaign: (id: string) => authHttp<T.BrandCampaign>(`/brand/campaigns/${id}`),
  createCampaign: (c: T.CampaignCreate, key: string) => {
    const {productName: _productName, creators, ...fields} = c;
    return authHttp<T.BrandCampaign>('/brand/campaigns', {method:'POST',headers:{'Idempotency-Key':key},body:JSON.stringify({...fields,creators:creators.map(({id,role,fee})=>({id,role,fee}))})});
  },
  updateCreativeBrief: (id: string, fields: T.CampaignCreativeBrief) =>
    authHttp<T.BrandCampaign>(`/brand/campaigns/${id}`, {method:'PATCH', body:JSON.stringify(fields)}),
  inviteAiCreator: (id: string, influencerId: string) =>
    authHttp<{collaborationId: string}>(`/brand/campaigns/${id}/ai-invitations`, {
      method:'POST', body:JSON.stringify({influencerId}),
    }),
  editDraft: (id: string, c: Omit<T.BrandCampaign, 'id' | 'spent' | 'metrics'>) => {
    const {productId: _productId, productName: _productName, creators: _creators, ...fields} = c;
    return authHttp<T.BrandCampaign>(`/brand/campaigns/${id}`, {method:'PATCH', body:JSON.stringify(fields)});
  },
  updateCampaignStatus: (id: string, status: T.CampaignStatus) => authHttp<T.BrandCampaign>(`/brand/campaigns/${id}`, {method:'PATCH',body:JSON.stringify({status})}),

  getCredits: () => authHttp<T.BrandCreditsData>('/brand/credits'),
  getCompany: () => authHttp<T.BrandCompany>('/brand/settings'),
  saveCompany: (c: T.BrandCompany) =>
    authHttp<T.BrandCompany>('/brand/settings', {method:'PUT',body:JSON.stringify(c)}),

};
