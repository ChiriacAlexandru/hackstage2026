import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Coins,
  FileSignature,
  MessageSquare,
  RotateCcw,
  Sparkles,
  UserRound,
  Wand2,
} from 'lucide-react';
import { toast } from 'sonner';
import { fmtMoney } from '@/config/app';
import { demoStore, useDemoStore } from '@/core/demoStore';
import { useSession, type UserRole } from '@/core/session';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { PageHeader } from '../shared/components/layout';
import { Badge, Button, ButtonLink, Card, DemoBadge } from '../shared/components/ui';

const FLOWS = [
  {
    title: '1. Reclamă AI: Generare → Aprobare → Publicare',
    icon: Wand2,
    description: 'Generezi o reclamă cu imaginea și vocea lui Ana Demo, apoi comuți pe Creator să o aprobi și revii la Brand să o publici.',
    steps: [
      { label: 'Deschide AI Studio (Brand)', to: '/brand/ai-studio', role: 'brand' as const },
      { label: 'Aprobă reclama (Creator)', to: '/creator/approvals', role: 'creator' as const },
      { label: 'Publică materialul (Brand)', to: '/brand/creatives', role: 'brand' as const },
    ],
  },
  {
    title: '2. Marketplace → Mesaj cu credite → Răspuns live',
    icon: MessageSquare,
    description: 'Pornești de pe profilul public al unui creator, inițiezi conversația cu credite și răspunzi din panoul Creatorului.',
    steps: [
      { label: 'Profil public @ana.demo', to: '/demo/profile/@ana.demo', role: 'guest' as const },
      { label: 'Mesagerie Brand (5 cr.)', to: '/brand/messages?creator=ana.demo', role: 'brand' as const },
      { label: 'Răspunde ca Creator', to: '/creator/messages?brand=Lumina%20Skincare%20SRL', role: 'creator' as const },
    ],
  },
  {
    title: '3. Licență AI & Colaborări → Venituri Creator',
    icon: FileSignature,
    description: 'Trimiți o ofertă sau o licență din Brand, o semnezi ca Creator și urmărești actualizarea automată a veniturilor.',
    steps: [
      { label: 'Licențe AI (Brand)', to: '/brand/licenses', role: 'brand' as const },
      { label: 'Semnează consimțământ (Creator)', to: '/creator/licenses', role: 'creator' as const },
      { label: 'Vezi veniturile (Creator)', to: '/creator/earnings', role: 'creator' as const },
    ],
  },
];

const ROUTE_MAP: Array<{ group: string; role?: 'brand' | 'creator'; items: Array<[string, string]> }> = [
  {
    group: 'Public & Autentificare',
    items: [
      ['/', 'Landing Page'],
      ['/explore', 'Marketplace Creatori'],
      ['/explore/search', 'Căutare Semantică & Filtre'],
      ['/demo/profile/@ana.demo', 'Profil Public @ana.demo'],
      ['/how-it-works', 'Cum funcționează'],
      ['/pricing', 'Prețuri & Comisioane'],
      ['/faq', 'Întrebări frecvente'],
      ['/contact', 'Contact & Suport'],
      ['/legal', 'Termeni & Licențiere AI'],
      ['/login', 'Autentificare'],
      ['/register', 'Alegere tip cont'],
      ['/register/brand', 'Înregistrare Brand'],
      ['/register/creator', 'Înregistrare Creator'],
      ['/forgot-password', 'Resetare parolă (cerere)'],
      ['/reset-password?token=demo', 'Setare parolă nouă'],
    ],
  },
  {
    group: 'Brand Dashboard (Lumina Skincare SRL)',
    role: 'brand',
    items: [
      ['/brand/dashboard', 'Dashboard Brand'],
      ['/brand/notifications', 'Notificări Brand'],
      ['/brand/messages', 'Mesagerie Brand'],
      ['/brand/campaigns', 'Campanii publicitare'],
      ['/brand/campaigns/new', 'Creare campanie'],
      ['/brand/campaigns/cmp-1', 'Detaliu campanie'],
      ['/brand/discover', 'Descoperire influenceri'],
      ['/brand/matching', 'Recomandări AI'],
      ['/brand/favorites', 'Influenceri salvați'],
      ['/brand/products', 'Produsele companiei'],
      ['/brand/ai-studio', 'Generator reclame AI'],
      ['/brand/creatives', 'Reclame generate'],
      ['/brand/collaborations', 'Colaborări clasice'],
      ['/brand/licenses', 'Licențe achiziționate'],
      ['/brand/credits', 'Credite și achiziții'],
      ['/brand/billing', 'Facturi și tranzacții'],
      ['/brand/settings', 'Setări companie'],
      ['/brand/onboarding', 'Onboarding Brand'],
    ],
  },
  {
    group: 'Creator Dashboard (Ana Demo)',
    role: 'creator',
    items: [
      ['/creator/dashboard', 'Dashboard Creator'],
      ['/creator/notifications', 'Notificări Creator'],
      ['/creator/messages', 'Mesagerie Creator'],
      ['/creator/requests', 'Cereri primite'],
      ['/creator/collaborations', 'Colaborări active'],
      ['/creator/profile', 'Editare profil public'],
      ['/creator/social-accounts', 'Conturi social media'],
      ['/creator/content-analysis', 'Analiza conținutului AI'],
      ['/creator/audience', 'Analiza audienței'],
      ['/creator/digital-twin', 'Imagine și voce AI'],
      ['/creator/licenses', 'Licențiere imagine/voce'],
      ['/creator/approvals', 'Aprobări reclame AI'],
      ['/creator/creatives', 'Istoric reclame'],
      ['/creator/restrictions', 'Restricții categorii/branduri'],
      ['/creator/services', 'Servicii și tarife'],
      ['/creator/earnings', 'Venituri și retrageri'],
      ['/creator/settings', 'Setări cont'],
      ['/creator/onboarding', 'Onboarding Creator'],
    ],
  },
];

export default function DemoHubPage() {
  useDocumentTitle('Hub Demo & Navigare');
  const navigate = useNavigate();
  const store = useDemoStore();
  const { session, switchRole } = useSession();

  const brandBadges = demoStore.getBrandBadges();
  const creatorBadges = demoStore.getCreatorBadges();

  const activate = (role: UserRole, to?: string) => {
    switchRole(role);
    if (to) navigate(to);
    else toast.success(`Rol activ schimbat: ${role === 'guest' ? 'Vizitator Public' : role === 'brand' ? 'Brand' : 'Creator'}.`);
  };

  const resetAll = () => {
    demoStore.resetDemoData();
    switchRole('guest');
    toast.success('Toate datele demo au fost resetate la starea inițială.');
  };

  return (
    <>
      <PageHeader
        eyebrow="Sistem unificat"
        title="Hub Demo — Navigare completă și fluxuri live"
        description="Toate cele trei module (Public, Brand, Creator) împart același store reactiv. Orice acțiune într-un portal se reflectă instant în celelalte."
      >
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <DemoBadge label="Date demo persistente în browser" />
          <Button variant="outlineDark" onClick={resetAll} leftIcon={<RotateCcw className="h-4 w-4" aria-hidden />}>
            Resetează toate datele demo
          </Button>
        </div>
      </PageHeader>

      <div className="container-page space-y-14 pb-20">
        {/* 1. Roluri și stare live */}
        <section aria-labelledby="roles-title">
          <h2 id="roles-title" className="text-h2 mb-5">1. Alege perspectiva activă</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Card className={`flex flex-col gap-4 ${session.role === 'guest' ? 'border-2 border-primary' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-control bg-primary-light">
                  <Compass className="h-5 w-5" aria-hidden />
                </span>
                {session.role === 'guest' && <Badge tone="accent">Rol activ</Badge>}
              </div>
              <div>
                <h3 className="text-h3">Vizitator Public</h3>
                <p className="mt-1 text-[15px] text-onlight-muted">
                  Explorează {demoStore.getPublicCreators().length} creatori, căutarea semantică, prețurile și profilurile publice.
                </p>
              </div>
              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                <Button variant="dark" onClick={() => activate('guest', '/explore')}>
                  Deschide Marketplace
                </Button>
              </div>
            </Card>

            <Card className={`flex flex-col gap-4 ${session.role === 'brand' ? 'border-2 border-primary' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-control bg-primary-light">
                  <Building2 className="h-5 w-5" aria-hidden />
                </span>
                {session.role === 'brand' && <Badge tone="accent">Rol activ</Badge>}
              </div>
              <div>
                <h3 className="text-h3">{store.company.name}</h3>
                <p className="mt-1 text-[15px] text-onlight-muted">
                  Sold: <strong>{store.creditsData.balance} credite</strong> · {brandBadges.campaigns} campanii active · {brandBadges.creatives} reclame în aprobare
                </p>
              </div>
              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                <Button variant="dark" onClick={() => activate('brand', '/brand/dashboard')}>
                  Deschide Panou Brand
                </Button>
                <ButtonLink to="/brand/ai-studio" variant="outlineLight" onClick={() => switchRole('brand')}>
                  AI Studio
                </ButtonLink>
              </div>
            </Card>

            <Card className={`flex flex-col gap-4 ${session.role === 'creator' ? 'border-2 border-primary' : ''}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-control bg-primary-light">
                  <UserRound className="h-5 w-5" aria-hidden />
                </span>
                {session.role === 'creator' && <Badge tone="accent">Rol activ</Badge>}
              </div>
              <div>
                <h3 className="text-h3">{store.creatorProfile.displayName} ({store.creatorProfile.handle})</h3>
                <p className="mt-1 text-[15px] text-onlight-muted">
                  Disponibil: <strong>{fmtMoney(store.creatorEarnings.available)}</strong> · {creatorBadges.approvals} aprobări · {creatorBadges.requests} cereri noi
                </p>
              </div>
              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                <Button variant="dark" onClick={() => activate('creator', '/creator/dashboard')}>
                  Deschide Panou Creator
                </Button>
                <ButtonLink to="/creator/approvals" variant="outlineLight" onClick={() => switchRole('creator')}>
                  Aprobări AI
                </ButtonLink>
              </div>
            </Card>
          </div>
        </section>

        {/* 2. Fluxuri cross-portal */}
        <section aria-labelledby="flows-title">
          <h2 id="flows-title" className="text-h2 mb-5">2. Fluxuri sincronizate între panouri</h2>
          <div className="grid gap-4 lg:grid-cols-3">
            {FLOWS.map((flow) => (
              <Card key={flow.title} className="flex flex-col gap-4">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary-light">
                    <flow.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="text-[16px] font-semibold">{flow.title}</h3>
                    <p className="mt-1 text-caption text-onlight-muted">{flow.description}</p>
                  </div>
                </div>
                <ol className="mt-auto space-y-2 border-t border-line-light pt-3">
                  {flow.steps.map((st, idx) => (
                    <li key={st.to}>
                      <button
                        type="button"
                        onClick={() => activate(st.role, st.to)}
                        className="flex min-h-11 w-full items-center justify-between gap-2 rounded-control bg-surface-soft px-3 text-left text-caption font-semibold text-onlight transition-colors hover:bg-primary-light"
                      >
                        <span className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
                          Pasul {idx + 1}: {st.label}
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ol>
              </Card>
            ))}
          </div>
        </section>

        {/* 3. Hartă completă a tuturor paginilor */}
        <section aria-labelledby="sitemap-title">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h2 id="sitemap-title" className="text-h2 flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" aria-hidden />
              3. Toate paginile aplicației (52+ rute navigabile)
            </h2>
            <span className="inline-flex items-center gap-1.5 text-caption text-ondark-muted">
              <Coins className="h-4 w-4 text-primary" aria-hidden />
              Date demo sincronizate automat
            </span>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            {ROUTE_MAP.map((col) => (
              <Card key={col.group}>
                <h3 className="text-h3">{col.group}</h3>
                <ul className="mt-4 divide-y divide-line-light">
                  {col.items.map(([to, label]) => (
                    <li key={to}>
                      <Link
                        to={to}
                        onClick={() => { if (col.role) switchRole(col.role); }}
                        className="flex min-h-11 items-center justify-between gap-2 py-2 text-[15px] font-medium text-onlight transition-colors hover:text-primary-hover"
                      >
                        <span>{label}</span>
                        <span className="truncate text-caption text-onlight-muted">{to}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
