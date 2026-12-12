import {
  Bell, LayoutDashboard, MessageSquare, Inbox, Handshake, UserRound, Share2, ScanSearch, Users, ScanFace,
  FileSignature, ShieldBan, ClipboardCheck, Clapperboard, Tag, Wallet, Settings, Rocket,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem { to: string; label: string; icon: LucideIcon; badgeKey?: string }

export const creatorNav: Array<{ group: string; items: NavItem[] }> = [
  { group: 'General', items: [
    { to: '/creator/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/creator/notifications', label: 'Notificări', icon: Bell, badgeKey: 'notifications' },
    { to: '/creator/messages', label: 'Mesagerie', icon: MessageSquare },
    { to: '/creator/requests', label: 'Cereri primite', icon: Inbox },
    { to: '/creator/collaborations', label: 'Colaborări', icon: Handshake },
  ] },
  { group: 'Profil și analiză', items: [
    { to: '/creator/profile', label: 'Profil public', icon: UserRound },
    { to: '/creator/social-accounts', label: 'Conturi social media', icon: Share2 },
    { to: '/creator/content-analysis', label: 'Analiza conținutului', icon: ScanSearch },
    { to: '/creator/audience', label: 'Analiza audienței', icon: Users },
  ] },
  { group: 'Imagine și licențiere AI', items: [
    { to: '/creator/digital-twin', label: 'Imagine și voce AI', icon: ScanFace },
    { to: '/creator/licenses', label: 'Licențiere', icon: FileSignature },
    { to: '/creator/approvals', label: 'Aprobări reclame', icon: ClipboardCheck, badgeKey: 'approvals' },
    { to: '/creator/creatives', label: 'Istoric reclame', icon: Clapperboard },
    { to: '/creator/restrictions', label: 'Restricții', icon: ShieldBan },
  ] },
  { group: 'Business', items: [
    { to: '/creator/services', label: 'Servicii și tarife', icon: Tag },
    { to: '/creator/earnings', label: 'Venituri', icon: Wallet },
    { to: '/creator/settings', label: 'Setări cont', icon: Settings },
    { to: '/creator/onboarding', label: 'Configurare inițială', icon: Rocket },
  ] },
];
