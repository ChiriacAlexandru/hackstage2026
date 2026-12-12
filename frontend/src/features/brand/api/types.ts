export type Platform = 'instagram' | 'tiktok' | 'youtube' | 'facebook';

export interface BrandCompany {
  name: string;
  industry: string;
  website: string;
  cui: string;
  regCom: string;
  address: string;
  contactName: string;
  contactEmail: string;
  description: string;
  tone: string;
  targetAudience: string;
  notifyApprovals: boolean;
  notifyMessages: boolean;
  notifyBudget: boolean;
}

export interface BrandDashboardSummary {
  creditsBalance: number;
  activeCampaigns: number;
  totalSpentMonth: number;
  monthDelta: number;
  pendingApprovals: number;
  activeLicenses: number;
  activeCollaborations: number;
  spendByMonth: Array<{ label: string; campaigns: number; licensing: number }>;
  tasks: Array<{ id: string; title: string; kind: 'approval' | 'campaign' | 'message' | 'license'; to: string }>;
  topCampaigns: Array<{ id: string; name: string; status: CampaignStatus; spent: number; budget: number; creatorsCount: number }>;
}

export interface BrandInfluencer {
  id: string;
  name: string;
  handle: string;
  location: string;
  categories: string[];
  platforms: Platform[];
  followers: number;
  engagementRate: number;
  startingRate: number;
  messageCostCredits: number;
  aiLicensingAvailable: boolean;
  usesImage: boolean;
  usesVoice: boolean;
  verified: boolean;
  favorite: boolean;
  bio: string;
  matchScore?: number; // Doar dacă există date suficiente
  matchConfidence: 'high' | 'medium' | 'insufficient';
  matchReasons: string[];
  audienceSummary: string;
  toneSummary: string;
  blockedCategories: string[];
  avatar?: string | null;
  aiLicensingRate?: number | null;
}

export interface BrandProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  sku: string;
  url: string;
  description: string;
  keyBenefits: string[];
  targetAudience: string;
  active: boolean;
  imageUrl?: string;
}

export type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed';

export interface BrandCampaign {
  id: string;
  name: string;
  productId: string;
  productName: string;
  objective: 'Awareness' | 'Conversii' | 'Lansare produs' | 'Retargeting';
  type: 'ai_ads' | 'classic' | 'hybrid';
  status: CampaignStatus;
  budget: number;
  spent: number;
  startDate: string;
  endDate: string;
  channels: Platform[];
  brief: string;
  targetAudience: string;
  deliverables: string[];
  language?: string;
  durationSeconds?: number;
  aspectRatio?: string;
  tone?: string;
  visualStyle?: string;
  callToAction?: string;
  requirements?: string;
  restrictions?: string;
  creators: Array<{
    collaborationId?: string;
    id: string;
    name: string;
    handle: string;
    role: 'Licență AI' | 'Colaborare clasică';
    status: 'confirmed' | 'pending' | 'delivered';
    fee: number;
    decision?: 'new' | 'accepted' | 'declined';
    consentStatus?: string | null;
  }>;
  metrics: {
    impressions: number;
    clicks: number;
    ctr: number;
    conversions: number;
  };
}

export type CampaignCreate = Omit<BrandCampaign, 'id' | 'spent' | 'metrics'> & {
  autoGenerateScript?: boolean;
};

export type CampaignCreativeBrief = Pick<BrandCampaign,
  'brief' | 'targetAudience' | 'channels' | 'language' | 'durationSeconds' | 'aspectRatio' |
  'tone' | 'visualStyle' | 'callToAction' | 'requirements'
>;

export type CampaignRecord = Pick<BrandCampaign,
  'id' | 'name' | 'productName' | 'objective' | 'type' | 'status' | 'budget' |
  'startDate' | 'endDate' | 'channels' | 'brief' | 'targetAudience' | 'deliverables'
> & { createdAt: string; updatedAt: string };

export type CampaignInput = Omit<CampaignRecord, 'id' | 'createdAt' | 'updatedAt' | 'status'> & {
  status: 'draft' | 'active';
};

export type CreativeStatus = 'pending_approval' | 'approved' | 'rejected' | 'published';

export interface BrandCreative {
  id: string;
  campaignId: string;
  campaignName: string;
  productName: string;
  creatorId: string;
  creatorName: string;
  creatorHandle: string;
  format: 'Video 9:16 (Reels / TikTok)' | 'Video 4:5 (Feed)' | 'Imagine 1:1 (Feed)' | 'Banner 1200×628';
  channel: string;
  duration: string;
  usesImage: boolean;
  usesVoice: boolean;
  script: string;
  caption: string;
  cta: string;
  status: CreativeStatus;
  creditsUsed: number;
  createdAt: string;
  updatedAt: string;
  rejectionReason?: string;
}

export type CollabStatus = 'invited' | 'in_progress' | 'in_review' | 'completed' | 'cancelled';

export interface BrandCollaboration {
  id: string;
  campaignId: string;
  campaignName: string;
  creatorId: string;
  creatorName: string;
  creatorHandle: string;
  service: string;
  platform: Platform;
  fee: number;
  deadline: string;
  status: CollabStatus;
  brief: string;
  deliverables: Array<{ label: string; done: boolean }>;
  updatedAt: string;
}

export type LicenseStatus = 'active' | 'pending_consent' | 'expiring_soon' | 'expired' | 'revoked';

export interface BrandLicense {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorHandle: string;
  productName: string;
  usesImage: boolean;
  usesVoice: boolean;
  channels: string[];
  territory: string;
  startDate: string;
  endDate: string;
  fee: number;
  status: LicenseStatus;
  restrictions: string[];
  adsGenerated: number;
  maxAds: number;
}

export interface BrandConversation {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorHandle: string;
  topic: string;
  creditsPaid: number;
  unread: number;
  lastMessage: string;
  updatedAt: string;
}

export interface BrandMessage {
  id: string;
  conversationId: string;
  from: 'brand' | 'creator';
  text: string;
  at: string;
}

export interface CreditPack {
  id: string;
  name: string;
  credits: number;
  bonus: number;
  priceRon: number;
  popular?: boolean;
  description: string;
}

export interface CreditLedgerItem {
  id: string;
  date: string;
  description: string;
  kind: 'purchase' | 'message' | 'ai_generation' | 'matching';
  delta: number;
  balanceAfter: number;
}

export interface BrandCreditsData {
  balance: number;
  monthlyIncluded: number;
  usedThisMonth: number;
  packs: CreditPack[];
  costs: Array<{ action: string; credits: number; note: string }>;
  ledger: CreditLedgerItem[];
}

export interface BrandInvoice {
  id: string;
  number: string;
  date: string;
  description: string;
  category: 'Credite' | 'Licență AI' | 'Colaborare clasică';
  amountRon: number;
  vatRon: number;
  status: 'paid' | 'pending' | 'refunded';
  paymentMethod: string;
}
