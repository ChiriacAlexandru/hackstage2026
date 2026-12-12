export interface AppNotification {
  id: string;
  audience: 'brand' | 'creator';
  title: string;
  body: string;
  kind: 'approval' | 'message' | 'license' | 'campaign' | 'request' | 'payment' | 'system';
  to: string;
  createdAt: string;
  read: boolean;
}
