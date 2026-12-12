import { useState } from 'react';
import {
  ArrowRight,
  Ban,
  BrainCircuit,
  CheckCircle2,
  Lock,
  Pause,
  Play,
  ShieldBan,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useSession } from '@/core/session';
import { cn } from '@/shared/components/cn';
import { Badge, Button, ButtonLink } from '../../shared/components/ui';
import { TiltCard } from './TiltCard';

type StepId = 'matching' | 'consent' | 'studio';

const STEPS: Array<{ id: StepId; n: string; icon: typeof BrainCircuit; title: string; text: string }> = [
  {
    id: 'matching',
    n: '01',
    icon: BrainCircuit,
    title: 'Descrii produsul & AI Matching',
    text: 'Scrii liber ce vinzi și publicul dorit. Filtrele exclud automat creatorii care au blocat categoria ta.',
  },
  {
    id: 'consent',
    n: '02',
    icon: ShieldBan,
    title: 'Licență clară & categorii blocate',
    text: 'Creatorul stabilește exact durata, canalele, teritoriul și industriile pe care le refuză.',
  },
  {
    id: 'studio',
    n: '03',
    icon: Wand2,
    title: 'AI Studio → Aprobare → Publicare',
    text: 'Generezi reclama cu imaginea și vocea licențiate; materialul devine publicabil doar după aprobarea creatorului.',
  },
];

const BRIEF_PRESETS = [
  {
    label: 'Skincare ten sensibil',
    creator: '@ana.demo',
    metrics: [
      { label: 'Potrivire conținut', value: 96 },
      { label: 'Audiență reală (24–38 ani)', value: 92 },
      { label: 'Engagement organic', value: 89 },
      { label: 'Siguranță brand', value: 98 },
    ],
  },
  {
    label: 'Alergare & nutriție sportivă',
    creator: '@vlad.runs',
    metrics: [
      { label: 'Potrivire conținut', value: 94 },
      { label: 'Audiență reală (sport)', value: 91 },
      { label: 'Engagement organic', value: 88 },
      { label: 'Siguranță brand', value: 97 },
    ],
  },
  {
    label: 'Gadgeturi & review-uri tech',
    creator: '@tudor.tech',
    metrics: [
      { label: 'Potrivire conținut', value: 93 },
      { label: 'Audiență reală (18–34 ani)', value: 90 },
      { label: 'Engagement organic', value: 84 },
      { label: 'Siguranță brand', value: 92 },
    ],
  },
];

const RESTRICTION_ITEMS = [
  { id: 'gambling', label: 'Jocuri de noroc / pariuri' },
  { id: 'alcohol', label: 'Alcool & spirtoase' },
  { id: 'crypto', label: 'Crypto & investiții speculative' },
];

const MINI_EQ = [42, 78, 56, 94, 62, 84, 48, 72, 88, 52];

/** Explorer interactiv 3D pentru procesul în 3 pași de pe Landing Page. */
export function InteractiveWorkflowSection() {
  const { switchRole } = useSession();
  const [step, setStep] = useState<StepId>('matching');
  const [briefIdx, setBriefIdx] = useState(0);
  const [blocked, setBlocked] = useState<string[]>(['gambling', 'crypto']);
  const [adApproved, setAdApproved] = useState(false);
  const [playingAudio, setPlayingAudio] = useState(false);

  const preset = BRIEF_PRESETS[briefIdx] ?? BRIEF_PRESETS[0]!;

  const toggleBlocked = (id: string) => {
    setBlocked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <section className="container-page py-16 lg:py-24" aria-labelledby="steps-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">Workflow interactiv 3D</p>
          <h2 id="steps-title" className="text-h1 mt-2 max-w-xl">
            De la idee la reclamă, într-un singur loc
          </h2>
        </div>
        <ButtonLink to="/how-it-works" variant="ghostDark">
          Detalii despre proces <ArrowRight className="h-4 w-4" aria-hidden />
        </ButtonLink>
      </div>

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1fr_1.15fr] lg:gap-10">
        {/* Selectoare pași 3D */}
        <div className="space-y-4" role="tablist" aria-label="Pașii procesului">
          {STEPS.map((s) => {
            const active = s.id === step;
            const StepIcon = s.icon;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStep(s.id)}
                className={cn(
                  'group w-full rounded-card border p-5 text-left transition-all duration-300',
                  active
                    ? 'card-3d-dark -translate-y-0.5 border-primary bg-canvas-soft'
                    : 'border-line-dark bg-canvas/80 hover:border-ondark-muted hover:bg-canvas-soft/70',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        'inline-flex h-8 w-8 items-center justify-center rounded-control transition-colors',
                        active ? 'bg-primary text-onlight' : 'bg-canvas-soft text-primary',
                      )}
                    >
                      <StepIcon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className={cn('text-sm font-bold', active ? 'text-primary' : 'text-ondark-muted')}>
                      {s.n}
                    </span>
                  </div>
                  {active && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-0.5 text-caption font-semibold text-onlight">
                      <span className="h-1.5 w-1.5 rounded-full bg-onlight" aria-hidden />
                      Activ
                    </span>
                  )}
                </div>
                <h3 className="text-h3 mt-3 text-ondark">{s.title}</h3>
                <p className="mt-1.5 text-[15px] text-ondark-muted">{s.text}</p>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-line-dark">
                  <div
                    className={cn(
                      'h-full rounded-full bg-primary transition-all duration-500',
                      active ? 'w-full' : 'w-0 group-hover:w-1/3',
                    )}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Consolă 3D cu strat de profunzime posterior */}
        <TiltCard maxTilt={5}>
          <div className="relative">
            {/* Strat fundal 3D */}
            <div
              aria-hidden="true"
              className="z-layer-back absolute inset-x-3 -bottom-2 top-3 hidden rounded-card border border-line-dark bg-canvas-soft/85 sm:block"
            />
            <div className="card-3d-light surface-light relative rounded-card border border-line-light bg-surface p-6 text-onlight sm:p-8">
              {step === 'matching' && (
                <div>
                  <div className="z-layer-2 flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="accent" icon={<Sparkles className="h-3.5 w-3.5" aria-hidden />}>
                      Simulare AI Matching
                    </Badge>
                    <span className="text-caption font-semibold text-onlight-muted">Recomandat: {preset.creator}</span>
                  </div>
                  <p className="z-layer-1 mt-4 text-caption font-semibold text-onlight-muted">Alege un brief de test:</p>
                  <div className="z-layer-2 mt-2 flex flex-wrap gap-2">
                    {BRIEF_PRESETS.map((b, i) => (
                      <button
                        key={b.label}
                        type="button"
                        onClick={() => setBriefIdx(i)}
                        className={cn(
                          'min-h-10 rounded-control border px-3 text-caption font-semibold transition-colors',
                          i === briefIdx
                            ? 'border-onlight bg-canvas text-ondark'
                            : 'border-line-light bg-surface-soft text-onlight hover:border-line-strong',
                        )}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                  <div className="z-layer-1 mt-6 space-y-3.5">
                    {preset.metrics.map((m) => (
                      <div key={m.label}>
                        <div className="flex justify-between text-caption font-semibold">
                          <span>{m.label}</span>
                          <span>{m.value}%</span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-soft">
                          <div
                            className="h-full rounded-full bg-primary transition-all duration-500"
                            style={{ width: `${m.value}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="z-layer-2 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line-light pt-4">
                    <span className="text-caption text-onlight-muted">Scor orientativ pe date reale de audiență.</span>
                    <ButtonLink to={`/explore/search?q=${encodeURIComponent(preset.label)}`} variant="dark">
                      Caută în marketplace
                    </ButtonLink>
                  </div>
                </div>
              )}

              {step === 'consent' && (
                <div>
                  <div className="z-layer-2 flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="neutral" icon={<Ban className="h-3.5 w-3.5" aria-hidden />}>
                      Protecție automată categorii
                    </Badge>
                    <span className="text-caption font-semibold text-onlight-muted">{blocked.length} blocate</span>
                  </div>
                  <p className="z-layer-1 mt-4 text-[15px] text-onlight-muted">
                    Comută categoriile pe care creatorul le interzice. Sistemul blochează instant generarea reclamelor AI din acele industrii:
                  </p>
                  <div className="z-layer-2 mt-5 space-y-2.5">
                    {RESTRICTION_ITEMS.map((item) => {
                      const isBlocked = blocked.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={isBlocked}
                          onClick={() => toggleBlocked(item.id)}
                          className={cn(
                            'flex min-h-12 w-full items-center justify-between gap-3 rounded-control border px-4 py-2.5 text-left transition-colors',
                            isBlocked ? 'border-error bg-surface-soft' : 'border-line-light bg-surface hover:bg-surface-soft',
                          )}
                        >
                          <span className="text-[15px] font-semibold">{item.label}</span>
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-caption font-semibold',
                              isBlocked ? 'bg-error text-ondark' : 'bg-surface-soft text-onlight-muted',
                            )}
                          >
                            {isBlocked ? 'Blocat' : 'Permis'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="z-layer-2 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line-light pt-4">
                    <span className="text-caption text-onlight-muted">Consimțământ separat pentru imagine și voce.</span>
                    <ButtonLink
                      to="/creator/restrictions"
                      variant="dark"
                      onClick={() => switchRole('creator')}
                    >
                      Vezi în panoul Creator
                    </ButtonLink>
                  </div>
                </div>
              )}

              {step === 'studio' && (
                <div>
                  <div className="z-layer-2 flex flex-wrap items-center justify-between gap-2">
                    <Badge tone="accent" icon={<Wand2 className="h-3.5 w-3.5" aria-hidden />}>
                      Generat cu AI
                    </Badge>
                    <Badge
                      tone={adApproved ? 'success' : 'warning'}
                      icon={adApproved ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> : <Lock className="h-3.5 w-3.5" aria-hidden />}
                    >
                      {adApproved ? 'Aprobată · Gata de publicare' : 'Blocată până la aprobare'}
                    </Badge>
                  </div>

                  <div className="z-layer-2 bg-stage-grid mt-5 rounded-card border border-line-dark bg-canvas p-5 text-ondark shadow-md">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-caption text-ondark-muted">Lumina Skincare SRL · Video 9:16 (Instagram Reels)</p>
                      <button
                        type="button"
                        onClick={() => setPlayingAudio((v) => !v)}
                        aria-pressed={playingAudio}
                        className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-3 text-caption font-semibold text-onlight transition-colors hover:bg-primary-hover"
                      >
                        {playingAudio ? <Pause className="h-3 w-3" aria-hidden /> : <Play className="h-3 w-3" aria-hidden />}
                        {playingAudio ? 'Pauză' : 'Audio'}
                      </button>
                    </div>

                    <div className="mt-3 flex h-7 items-end gap-1" aria-hidden="true">
                      {MINI_EQ.map((h, i) => (
                        <span
                          key={i}
                          style={{
                            height: `${h}%`,
                            animationDelay: `${i * 80}ms`,
                            transformOrigin: 'bottom',
                          }}
                          className={cn(
                            'flex-1 rounded-full bg-primary transition-opacity',
                            playingAudio ? 'animate-eq opacity-100' : 'opacity-45',
                          )}
                        />
                      ))}
                    </div>

                    <p className="mt-3 text-[15px] font-medium">
                      „Dimineața prefer o rutină simplă: două picături de Ser cu Vitamina C 15%, apoi SPF 50 invizibil.”
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line-dark pt-3 text-caption text-ondark-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="h-4 w-4 text-primary" aria-hidden />
                        Licență activă @ana.demo (Imagine + Voce)
                      </span>
                      <span>Etichetă AI inclusă</span>
                    </div>
                  </div>

                  <div className="z-layer-2 mt-5 flex flex-wrap items-center justify-between gap-3">
                    <Button
                      variant={adApproved ? 'outlineLight' : 'dark'}
                      onClick={() => setAdApproved((v) => !v)}
                    >
                      {adApproved ? 'Resetează simularea' : 'Simulează aprobarea creatorului'}
                    </Button>
                    <ButtonLink to="/demo" variant="ghostLight">
                      Testează fluxul real în Hub Demo →
                    </ButtonLink>
                  </div>
                </div>
              )}
            </div>
          </div>
        </TiltCard>
      </div>
    </section>
  );
}
