/** Contracte de date pentru modulul Creator. Backend-ul real trebuie să respecte aceste tipuri. */
export type Platform = 'instagram' | 'tiktok' | 'youtube' | 'facebook';

export interface CreatorProfile {
  id: string; displayName: string; handle: string; bio: string; location: string; languages: string[];
  categories: string[]; avatarUrl?: string; profileCompletion: number; publicUrl: string; messagePriceCredits: number;
}
export interface SocialAccount { id: string; platform: Platform; handle: string; followers: number; engagementRate: number; connected: boolean; lastSync?: string; status: 'ok' | 'expired' | 'disconnected' }
export interface DashboardSummary {
  available: number; pending: number; monthEarnings: number; monthDelta: number; profileViews: number; viewsDelta: number;
  pendingApprovals: number; newRequests: number; unreadMessages: number; activeLicenses: number;
  earningsByMonth: Array<{ label: string; classic: number; licensing: number }>;
  tasks: Array<{ id: string; title: string; to: string; kind: 'approval' | 'request' | 'message' | 'account' }>;
}
export interface ContentAnalysis {
  analyzedPosts: number; lastRun: string; sufficientData: boolean;
  themes: Array<{ label: string; value: number }>; tone: string[]; brandSafety: number;
  formats: Array<{ label: string; value: number }>;
  topPosts: Array<{ id: string; platform: Platform; title: string; engagement: number; date: string }>;
  insights: string[];
}
export interface AudienceData {
  totalFollowers: number; ageGroups: Array<{ label: string; value: number }>; gender: Array<{ label: string; value: number }>;
  countries: Array<{ label: string; value: number }>; cities: Array<{ label: string; value: number }>; interests: Array<{ label: string; value: number }>;
  growth: number[]; growthLabels: string[]; authenticity: number;
}
export interface DigitalTwin {
  image: { status: 'not_started' | 'processing' | 'ready'; samples: number; requiredSamples: number; updatedAt?: string };
  voice: { status: 'not_started' | 'processing' | 'ready'; minutes: number; requiredMinutes: number; updatedAt?: string };
  watermark: boolean;
}
export interface Service { id: string; name: string; type: 'classic' | 'ai_license' | 'message'; description: string; price: number; unit: string; deliveryDays?: number; active: boolean }
export interface CollabRequest {
  id: string; brand: string; product: string; type: 'classic' | 'ai_ad'; budget: number; deliverables: string; deadline: string;
  message: string; receivedAt: string; status: 'new' | 'accepted' | 'declined'; category: string;
  /** Calculat de backend pe baza restricțiilor creatorului. */
  violatesRestriction?: string;
}
export interface Collaboration {
  id: string; brand: string; title: string; type: 'classic' | 'ai_ad'; amount: number; dueDate: string; progress: number;
  stage: 'brief' | 'production' | 'review' | 'published' | 'paid';
}
export interface License {
  id: string; brand: string; product: string; assets: Array<'image' | 'voice'>; channels: string[]; territory: string[];
  startDate: string; endDate: string; fee: number; status: 'active' | 'pending_consent' | 'expired' | 'revoked'; adsGenerated: number;
}
export interface Restrictions { categories: string[]; brands: string[]; keywords: string[]; requireManualApproval: boolean }
export interface Approval {
  version?: number; content?: Record<string, unknown>;
  id: string; brand: string; product: string; licenseId: string; format: string; channel: string; script: string;
  caption: string; usesImage: boolean; usesVoice: boolean; submittedAt: string; expiresAt: string; duration: string;
}
export interface Creative {
  id: string; brand: string; product: string; format: string; channel: string; type: 'ai_ad' | 'classic';
  status: 'approved' | 'rejected' | 'published' | 'expired'; date: string; impressions?: number; reason?: string;
}
export interface Conversation { id: string; brand: string; contact: string; lastMessage: string; updatedAt: string; unread: number; creditsPaid: number }
export interface Message { id: string; conversationId: string; from: 'brand' | 'creator'; text: string; at: string }
export interface Transaction { id: string; date: string; description: string; type: 'licensing' | 'collaboration' | 'message' | 'withdrawal' | 'fee'; amount: number; status: 'completed' | 'pending' | 'failed' }
export interface Earnings { available: number; pending: number; lifetime: number; commissionRate: number; payoutMethod?: string; transactions: Transaction[] }
export interface AccountSettings { email: string; phone: string; language: string; twoFactor: boolean; notifications: Record<'requests' | 'approvals' | 'messages' | 'payments' | 'marketing', boolean> }
