import { USE_MOCK } from '@/config/app';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Layers,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Wand2,
} from 'lucide-react';
import { demoStore, useDemoStore } from '@/core/demoStore';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useAsync } from '../shared/hooks/useAsync';
import { getFeaturedCreators } from '../api';
import { ButtonLink, DemoBadge, ErrorState, EmptyState } from '../shared/components/ui';
import { CreatorCard, CreatorCardSkeleton, CreatorGrid } from '../shared/components/creator';
import { SemanticSearchBar } from '../features/marketplace';
import { LandingWorld3D } from '../components/landing/LandingWorld3D';
import { HeroCard3D } from '../components/landing/HeroCard3D';
import { TiltCard } from '../components/landing/TiltCard';
import { Reveal } from '../components/landing/Reveal';
import { AnimatedCounter } from '../components/landing/AnimatedCounter';
import { InteractiveWorkflowSection } from '../components/landing/InteractiveWorkflowSection';
import { AiFeatureCards } from '../components/landing/AiFeatureCards';
import { ConsentFeatureCards } from '../components/landing/ConsentFeatureCards';

const MARQUEE_ITEMS = [
  'Entertainment 2.0 · AI Creator Marketplace',
  'Analiză AI Imagine & Voce',
  'Licențiere cu Acord Explicit',
  'Potrivire Semantică în Timp Real',
  'Aprobare Obligatorie pe Fiecare Reclamă',
  'Zero Spam · Mesaje cu Credite',
  'Plăți în Escrow Securizat',
  'Brand Safety Verificat',
];

export default function LandingPage() {
  useDocumentTitle();
  const navigate = useNavigate();
  useDemoStore();
  const featured = useAsync(() => USE_MOCK ? getFeaturedCreators() : Promise.resolve([]), []);

  const allCreators = USE_MOCK ? demoStore.getPublicCreators() : [];
  const categoriesCount = new Set(allCreators.flatMap((c) => c.categories)).size;
  const aiReadyCount = allCreators.filter((c) => c.acceptsAiLicensing).length;
  const avgEng = allCreators.length
    ? allCreators.reduce((sum, c) => {
        const avg = c.platforms.reduce((s, p) => s + p.engagementRate, 0) / Math.max(1, c.platforms.length);
        return sum + avg;
      }, 0) / allCreators.length
    : 5.2;

  const kpis = [
    {
      label: 'Creatori în marketplace',
      icon: Users,
      value: <AnimatedCounter value={allCreators.length} suffix="+" />,
      hint: 'Profiluri publice verificate',
      barPct: 86,
      accent: false,
    },
    {
      label: 'Categorii active',
      icon: Layers,
      value: <AnimatedCounter value={categoriesCount} />,
      hint: 'Beauty, Tech, Sport, Lifestyle',
      barPct: 74,
      accent: true,
    },
    {
      label: 'Engagement mediu',
      icon: TrendingUp,
      value: <AnimatedCounter value={avgEng} decimals={1} suffix="%" />,
      hint: 'Peste media organică din piață',
      barPct: 82,
      accent: false,
    },
    {
      label: 'Licențiere AI disponibilă',
      icon: Wand2,
      value: <AnimatedCounter value={aiReadyCount} suffix=" profiluri" />,
      hint: 'Consimțământ imagine & voce',
      barPct: 68,
      accent: true,
    },
  ];

  return (
    <div className="relative overflow-x-clip">
      {/* Lume 3D continuă reactivă la scroll și cursor pe toată pagina */}
      <LandingWorld3D />

      <div className="relative z-10">
        {/* 1. Hero 3D Dynamic Stage */}
        <section className="border-b border-line-dark/70">
          <div className="container-page grid items-center gap-10 pb-16 pt-10 lg:grid-cols-[1.12fr_1fr] lg:gap-12 lg:pb-24 lg:pt-16">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 rounded-full border border-line-dark bg-canvas-soft/85 px-3.5 py-1.5 text-caption font-semibold text-primary backdrop-blur-xs">
                <Sparkles className="h-4 w-4" aria-hidden />
                Entertainment 2.0 · Influencer marketing cu AI
              </p>
              <h1 className="text-hero mt-5">
                Creatorul potrivit pentru produsul tău,{' '}
                <span className="text-primary">găsit în câteva secunde.</span>
              </h1>
              <p className="mt-5 max-w-xl text-[17px] text-ondark-muted lg:text-lg">
                Analizăm conținutul, imaginea, vocea și audiența creatorilor ca să găsești potrivirea cu cele mai bune șanse.
                Colaborezi clasic sau generezi reclame AI, licențiate cu acordul lor.
              </p>
              <div className="mt-8 max-w-2xl">
                <SemanticSearchBar
                  size="lg"
                  showExamples
                  onSearch={(q) => navigate(`/explore/search?q=${encodeURIComponent(q)}`)}
                />
              </div>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <ButtonLink to="/register/brand" variant="light" size="lg">
                  Sunt brand
                </ButtonLink>
                <ButtonLink to="/register/creator" variant="outlineDark" size="lg">
                  Sunt creator
                </ButtonLink>
                {USE_MOCK && (<ButtonLink to="/demo" variant="ghostDark" size="lg">
                  Încearcă Hub Demo <ArrowRight className="h-4 w-4" aria-hidden />
                </ButtonLink>)}
              </div>
            </div>

            <div className="min-w-0">
              {USE_MOCK && <HeroCard3D />}
            </div>
          </div>
        </section>

        {/* 2. Panglică Marquee 3D */}
        <div className="overflow-hidden border-b border-line-dark bg-canvas-soft/90 py-4 shadow-lg backdrop-blur-xs" aria-hidden="true">
          <div className="-rotate-1 scale-[1.02]">
            <div className="animate-marquee hover-pause flex w-max items-center gap-8 whitespace-nowrap">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                <span key={`${item}-${idx}`} className="inline-flex items-center gap-3 text-caption font-semibold uppercase tracking-wider text-ondark-muted">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 3. Bară KPI 3D (monoliți extrudați cu straturi Z) */}
        <section className="border-b border-line-dark/70 bg-canvas/55 py-12 backdrop-blur-[2px]" aria-label="Indicatori platformă">
          <div className="container-page">
            <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {USE_MOCK && kpis.map((k, idx) => (
                <Reveal key={k.label} delayMs={idx * 70}>
                  <TiltCard tone="dark" maxTilt={7}>
                    <div className="card-3d-dark bg-stage-grid rounded-card border border-line-dark bg-canvas-soft p-5">
                      <div className="z-layer-2 flex items-center justify-between gap-2">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-line-dark bg-canvas text-primary shadow-md">
                          <k.icon className="h-4 w-4" aria-hidden />
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ondark-muted">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                          </span>
                          Live
                        </span>
                      </div>
                      <dt className="z-layer-1 mt-4 text-caption text-ondark-muted">{k.label}</dt>
                      <dd className={`z-layer-2 mt-1 text-[30px] font-bold ${k.accent ? 'text-primary' : 'text-ondark'}`}>
                        {k.value}
                      </dd>
                      <p className="z-layer-1 mt-1 text-caption text-ondark-muted">{k.hint}</p>
                      <div className="z-layer-1 mt-3 h-1 overflow-hidden rounded-full bg-canvas">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${k.barPct}%` }} />
                      </div>
                    </div>
                  </TiltCard>
                </Reveal>
              ))}
            </dl>
          </div>
        </section>

        {/* 4. Creatori recomandați — plăci 3D peste scena orbitală */}
        <section className="border-b border-line-dark/70 bg-canvas-soft/65 py-16 backdrop-blur-[2px] lg:py-20" aria-labelledby="featured-title">
          <div className="container-page">
            <Reveal>
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 id="featured-title" className="text-h1">
                      Creatori verificați
                    </h2>
                    {USE_MOCK && <DemoBadge />}
                  </div>
                  <p className="mt-2 text-ondark-muted">Profiluri cu statistici analizate și tarife transparente.</p>
                </div>
                <ButtonLink to="/explore" variant="outlineDark">
                  Vezi tot marketplace-ul
                </ButtonLink>
              </div>
            </Reveal>

            {featured.status === 'loading' && (
              <div aria-busy="true" aria-label="Se încarcă creatorii">
                <CreatorGrid>
                  {Array.from({ length: 4 }, (_, i) => (
                    <li key={i}>
                      <CreatorCardSkeleton />
                    </li>
                  ))}
                </CreatorGrid>
              </div>
            )}
            {featured.status === 'error' && <ErrorState onRetry={featured.retry} />}
            {featured.status === 'success' && featured.data.length === 0 && (
              <EmptyState
                title="Încă nu avem creatori recomandați"
                description="Revino curând sau explorează tot marketplace-ul."
              />
            )}
            {featured.status === 'success' && featured.data.length > 0 && (
              <CreatorGrid label="Creatori verificați">
                {featured.data.map((c, idx) => (
                  <li key={c.id}>
                    <Reveal delayMs={idx * 70} className="h-full">
                      <TiltCard maxTilt={6} className="card-3d-light h-full">
                        <CreatorCard creator={c} />
                      </TiltCard>
                    </Reveal>
                  </li>
                ))}
              </CreatorGrid>
            )}
          </div>
        </section>

        {/* 5. Workflow interactiv 3D în 3 pași */}
        {USE_MOCK && <InteractiveWorkflowSection />}

        {/* 6. Capabilități AI — 4 plăci albe 3D plutitoare peste elicea neurală */}
        <section className="border-y border-line-dark/70 bg-canvas/55 py-16 backdrop-blur-[2px] lg:py-24" aria-labelledby="ai-title">
          <div className="container-page">
            <Reveal>
              <p className="text-sm font-semibold uppercase tracking-wider text-primary">Analiză AI 3D</p>
              <h2 id="ai-title" className="text-h1 mt-2 max-w-2xl text-ondark">
                Mai mult decât urmăritori: <span className="text-primary">înțelegem conținutul și publicul</span>
              </h2>
            </Reveal>
            <AiFeatureCards />
            <p className="mt-6 text-caption text-ondark-muted">
              Scorurile sunt estimări care te ajută să decizi; nu garantează rezultatele unei campanii.
            </p>
          </div>
        </section>

        {/* 7. Consimțământ și control — Sculptură 3D Scut + Trepte 3D */}
        <section className="container-page grid items-center gap-12 py-16 lg:grid-cols-[0.95fr_1.05fr] lg:py-24" aria-labelledby="consent-title">
          <Reveal>
            <div>
              {/* Mini-sculptură 3D Scut de Licențiere */}
              <div className="perspective-stage relative mb-8 flex h-44 w-full max-w-sm items-center justify-center overflow-hidden rounded-card border border-line-dark bg-canvas-soft/80 p-4">
                <div
                  aria-hidden="true"
                  className="animate-orbit-slow pointer-events-none absolute h-40 w-40 rounded-full border-2 border-primary/35"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-28 w-28 rounded-full border border-ondark-muted/30 [transform:rotateX(55deg)_rotateY(-25deg)]"
                />
                <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/50 bg-canvas text-primary shadow-xl">
                  <ShieldCheck className="h-8 w-8" strokeWidth={1.75} aria-hidden />
                </div>
                <span className="animate-float-slow absolute left-4 top-4 inline-flex items-center gap-1 rounded-full border border-line-dark bg-canvas px-2.5 py-1 text-caption font-semibold text-ondark shadow-md">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" aria-hidden /> Imagine
                </span>
                <span className="animate-float-delayed absolute bottom-4 right-4 inline-flex items-center gap-1 rounded-full border border-line-dark bg-canvas px-2.5 py-1 text-caption font-semibold text-ondark shadow-md">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" aria-hidden /> Voce AI
                </span>
              </div>

              <p className="inline-flex items-center gap-2 text-caption font-semibold uppercase tracking-wider text-primary">
                <ShieldCheck className="h-4 w-4" aria-hidden />
                Licențiere etică
              </p>
              <h2 id="consent-title" className="text-h1 mt-2">
                Creatorii păstrează controlul
              </h2>
              <p className="mt-4 text-[17px] text-ondark-muted">
                Imaginea și vocea unui creator se folosesc doar cu licență explicită: durată, canale, teritoriu și categorii permise.
                Fiecare reclamă AI e aprobată de creator înainte de publicare și este marcată ca generată cu AI.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink to="/register/creator" variant="accent" size="lg">
                  Devino creator
                </ButtonLink>
                <ButtonLink to="/legal#licentiere-ai" variant="outlineDark" size="lg">
                  Cum funcționează licența
                </ButtonLink>
              </div>
            </div>
          </Reveal>

          <ConsentFeatureCards />
        </section>

        {/* 8. CTA Final — Portal 3D de Scenă */}
        <section className="container-page pb-24 pt-4">
          <Reveal>
            <TiltCard tone="dark" maxTilt={4}>
              <div className="relative">
                {/* Strat de adâncime posterior */}
                <div
                  aria-hidden="true"
                  className="z-layer-back absolute inset-x-4 -bottom-2.5 top-3 hidden rounded-card border border-primary/35 bg-canvas/85 sm:block"
                />
                <div className="card-3d-dark bg-stage-grid relative overflow-hidden rounded-card border border-primary/55 bg-canvas-soft px-6 py-12 text-center text-ondark sm:px-12 lg:py-16">
                  <span
                    aria-hidden="true"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--primary) 26%, transparent), transparent 65%)',
                    }}
                    className="pointer-events-none absolute inset-0"
                  />
                  <div className="relative z-10">
                    <div className="z-layer-2 mx-auto flex max-w-xl flex-wrap items-center justify-center gap-2">
                      <span className="rounded-full border border-line-dark bg-canvas px-3 py-1 text-caption font-semibold text-primary shadow-sm">
                        {allCreators.length}+ Creatori
                      </span>
                      <span className="rounded-full border border-line-dark bg-canvas px-3 py-1 text-caption font-semibold text-ondark shadow-sm">
                        AI Studio Live
                      </span>
                      <span className="rounded-full border border-line-dark bg-canvas px-3 py-1 text-caption font-semibold text-ondark shadow-sm">
                        Escrow 100%
                      </span>
                    </div>
                    <h2 className="text-h1 z-layer-1 mt-5">
                      Începe cu <span className="text-primary">prima căutare</span>
                    </h2>
                    <p className="z-layer-1 mx-auto mt-3 max-w-xl text-[17px] text-ondark-muted">
                      Creează cont gratuit sau testează acum toate panourile sincronizate în Hub Demo. Plătești doar credite pentru mesaje și comision la colaborări încheiate.
                    </p>
                    <div className="z-layer-3 mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                      <ButtonLink to="/register" variant="light" size="lg">
                        Creează cont
                      </ButtonLink>
                      {USE_MOCK && (<ButtonLink to="/demo" variant="accent" size="lg">
                        Deschide Hub Demo
                      </ButtonLink>)}
                      <ButtonLink to="/pricing" variant="outlineDark" size="lg">
                        Vezi prețurile
                      </ButtonLink>
                    </div>
                  </div>
                </div>
              </div>
            </TiltCard>
          </Reveal>
        </section>
      </div>
    </div>
  );
}
