import {
  Bell, LayoutDashboard, MessageSquare, Inbox, Handshake, UserRound, Share2, ScanSearch, Users, ScanFace,
  FileSignature, ShieldBan, ClipboardCheck, Clapperboard, Tag, Wallet, Settings, Rocket,
  Compass, Sparkles, Heart, Package, Megaphone, PlusCircle, Wand2, Coins, Receipt, Building2,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem { to: string; label: string; icon: LucideIcon; badgeKey?: string }

export const creatorNav: Array<{ group: string; items: NavItem[] }> = [
  { group: 'General', items: [
    { to: '/creator/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/creator/notifications', label: 'Notificări', icon: Bell, badgeKey: 'notifications' },
    { to: '/creator/messages', label: 'Mesagerie', icon: MessageSquare, badgeKey: 'messages' },
    { to: '/creator/requests', label: 'Cereri primite', icon: Inbox, badgeKey: 'requests' },
    { to: '/creator/collaborations', label: 'Colaborări active', icon: Handshake },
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
    { to: '/creator/earnings', label: 'Venituri și retrageri', icon: Wallet },
    { to: '/creator/settings', label: 'Setări cont', icon: Settings },
    { to: '/creator/onboarding', label: 'Configurare inițială', icon: Rocket },
  ] },
];

export const brandNav: Array<{ group: string; items: NavItem[] }> = [
  { group: 'General', items: [
    { to: '/brand/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/brand/notifications', label: 'Notificări', icon: Bell, badgeKey: 'notifications' },
    { to: '/brand/messages', label: 'Mesagerie', icon: MessageSquare, badgeKey: 'messages' },
    { to: '/brand/campaigns', label: 'Campanii publicitare', icon: Megaphone, badgeKey: 'campaigns' },
    { to: '/brand/campaigns/new', label: 'Creare campanie', icon: PlusCircle },
  ] },
  { group: 'Influenceri & AI Matching', items: [
    { to: '/brand/discover', label: 'Descoperire influenceri', icon: Compass },
    { to: '/brand/matching', label: 'Recomandări AI', icon: Sparkles },
    { to: '/brand/favorites', label: 'Influenceri salvați', icon: Heart },
    { to: '/brand/products', label: 'Produsele companiei', icon: Package },
  ] },
  { group: 'Studio AI & Licențe', items: [
    { to: '/brand/ai-studio', label: 'Generator reclame AI', icon: Wand2 },
    { to: '/brand/creatives', label: 'Reclame generate', icon: Clapperboard, badgeKey: 'creatives' },
    { to: '/brand/collaborations', label: 'Colaborări clasice', icon: Handshake },
    { to: '/brand/licenses', label: 'Licențe achiziționate', icon: FileSignature },
  ] },
  { group: 'Financiar & Companie', items: [
    { to: '/brand/credits', label: 'Credite și achiziții', icon: Coins },
    { to: '/brand/billing', label: 'Facturi și tranzacții', icon: Receipt },
    { to: '/brand/settings', label: 'Setări companie', icon: Building2 },
    { to: '/brand/onboarding', label: 'Configurare inițială', icon: Rocket },
  ] },
];
