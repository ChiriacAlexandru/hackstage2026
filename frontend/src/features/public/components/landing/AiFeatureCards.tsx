import { BrainCircuit, Mic, ScanFace, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { Reveal } from './Reveal';
import { TiltCard } from './TiltCard';

const VOICE_BARS = [35, 70, 52, 92, 60, 84, 44, 76, 88, 48];
const AGE_BARS = [
  { label: '18–24', pct: 38 },
  { label: '25–34', pct: 46 },
  { label: '35–44', pct: 16 },
];

/** 4 plăci albe 3D extrudate (`card-3d-light`) cu straturi Z reale pentru secțiunea „Analiză AI”. */
export function AiFeatureCards() {
  return (
    <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {/* 1. Analiză imagine și conținut */}
      <li>
        <Reveal delayMs={0} className="h-full">
          <TiltCard className="h-full" maxTilt={7}>
            <div className="card-3d-light surface-light flex h-full flex-col rounded-card border border-line-light bg-surface p-5 text-onlight">
              <div className="z-layer-2 bg-stage-grid relative h-28 overflow-hidden rounded-control border border-line-dark bg-canvas p-3 text-ondark shadow-md">
                <span
                  aria-hidden="true"
                  className="animate-scan pointer-events-none absolute inset-x-0 top-2 h-0.5 bg-primary shadow-sm"
                />
                <div className="flex items-center justify-between text-caption">
                  <span className="inline-flex items-center gap-1 font-semibold text-primary">
                    <ScanFace className="h-3.5 w-3.5" aria-hidden /> Scan AI
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-canvas-soft px-2 py-0.5 text-[11px] font-semibold">
                    <ShieldCheck className="h-3 w-3 text-primary" aria-hidden /> 96%
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  <span className="rounded-full border border-line-dark bg-canvas-soft px-2 py-0.5 text-[11px] text-ondark">
                    #skincare
                  </span>
                  <span className="rounded-full border border-line-dark bg-canvas-soft px-2 py-0.5 text-[11px] text-ondark">
                    #editorial
                  </span>
                  <span className="rounded-full border border-primary/50 bg-primary/15 px-2 py-0.5 text-[11px] text-primary">
                    Brand Safe
                  </span>
                </div>
              </div>
              <span className="z-layer-3 -mt-3 ml-2 flex h-10 w-10 items-center justify-center rounded-control border border-line-light bg-primary-light shadow-md">
                <ScanFace className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              </span>
              <div className="z-layer-1 mt-3">
                <h3 className="text-[17px] font-semibold">Analiză imagine și conținut</h3>
                <p className="mt-1.5 text-[15px] text-onlight-muted">
                  Teme, stil vizual și siguranță pentru brand, extrase din postările publice.
                </p>
              </div>
            </div>
          </TiltCard>
        </Reveal>
      </li>

      {/* 2. Profil de voce */}
      <li>
        <Reveal delayMs={70} className="h-full">
          <TiltCard className="h-full" maxTilt={7}>
            <div className="card-3d-light surface-light flex h-full flex-col rounded-card border border-line-light bg-surface p-5 text-onlight">
              <div className="z-layer-2 bg-stage-grid flex h-28 flex-col justify-between overflow-hidden rounded-control border border-line-dark bg-canvas p-3 text-ondark shadow-md">
                <div className="flex items-center justify-between text-caption">
                  <span className="inline-flex items-center gap-1 font-semibold text-primary">
                    <Mic className="h-3.5 w-3.5" aria-hidden /> Amprentă vocală
                  </span>
                  <span className="text-[11px] text-ondark-muted">Cald · Clar</span>
                </div>
                <div className="flex h-10 items-end gap-1" aria-hidden="true">
                  {VOICE_BARS.map((h, i) => (
                    <span
                      key={i}
                      style={{ height: `${h}%`, animationDelay: `${i * 90}ms`, transformOrigin: 'bottom' }}
                      className="animate-eq flex-1 rounded-full bg-primary"
                    />
                  ))}
                </div>
              </div>
              <span className="z-layer-3 -mt-3 ml-2 flex h-10 w-10 items-center justify-center rounded-control border border-line-light bg-primary-light shadow-md">
                <Mic className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              </span>
              <div className="z-layer-1 mt-3">
                <h3 className="text-[17px] font-semibold">Profil de voce</h3>
                <p className="mt-1.5 text-[15px] text-onlight-muted">
                  Ton și ritm al vocii, folosite doar în reclame AI aprobate de creator.
                </p>
              </div>
            </div>
          </TiltCard>
        </Reveal>
      </li>

      {/* 3. Audiență reală */}
      <li>
        <Reveal delayMs={140} className="h-full">
          <TiltCard className="h-full" maxTilt={7}>
            <div className="card-3d-light surface-light flex h-full flex-col rounded-card border border-line-light bg-surface p-5 text-onlight">
              <div className="z-layer-2 bg-stage-grid flex h-28 flex-col justify-between overflow-hidden rounded-control border border-line-dark bg-canvas p-3 text-ondark shadow-md">
                <div className="flex items-center justify-between text-caption">
                  <span className="inline-flex items-center gap-1 font-semibold text-primary">
                    <Users className="h-3.5 w-3.5" aria-hidden /> Autenticitate
                  </span>
                  <span className="font-bold text-ondark">93% reală</span>
                </div>
                <div className="space-y-1.5">
                  {AGE_BARS.map((b) => (
                    <div key={b.label} className="flex items-center gap-2 text-[11px]">
                      <span className="w-9 text-ondark-muted">{b.label}</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-canvas-soft">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${b.pct * 1.8}%` }} />
                      </div>
                      <span className="w-7 text-right font-semibold">{b.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
              <span className="z-layer-3 -mt-3 ml-2 flex h-10 w-10 items-center justify-center rounded-control border border-line-light bg-primary-light shadow-md">
                <Users className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              </span>
              <div className="z-layer-1 mt-3">
                <h3 className="text-[17px] font-semibold">Audiență reală</h3>
                <p className="mt-1.5 text-[15px] text-onlight-muted">
                  Vârstă, gen, orașe și estimarea audienței autentice, nu doar numărul de urmăritori.
                </p>
              </div>
            </div>
          </TiltCard>
        </Reveal>
      </li>

      {/* 4. Potrivire semantică */}
      <li>
        <Reveal delayMs={210} className="h-full">
          <TiltCard className="h-full" maxTilt={7}>
            <div className="card-3d-light surface-light flex h-full flex-col rounded-card border border-line-light bg-surface p-5 text-onlight">
              <div className="z-layer-2 bg-stage-grid flex h-28 flex-col justify-between overflow-hidden rounded-control border border-line-dark bg-canvas p-3 text-ondark shadow-md">
                <div className="flex items-center gap-1.5 rounded-sm border border-line-dark bg-canvas-soft px-2 py-1 text-[11px] text-ondark-muted">
                  <Sparkles className="h-3 w-3 shrink-0 text-primary" aria-hidden />
                  <span className="truncate">„SPF ten sensibil 25-34”</span>
                </div>
                <div className="flex items-center justify-between rounded-sm border border-primary/40 bg-canvas-soft px-2.5 py-1.5">
                  <span className="text-caption font-semibold text-ondark">@ana.demo</span>
                  <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-onlight">
                    94% match
                  </span>
                </div>
              </div>
              <span className="z-layer-3 -mt-3 ml-2 flex h-10 w-10 items-center justify-center rounded-control border border-line-light bg-primary-light shadow-md">
                <BrainCircuit className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              </span>
              <div className="z-layer-1 mt-3">
                <h3 className="text-[17px] font-semibold">Potrivire semantică</h3>
                <p className="mt-1.5 text-[15px] text-onlight-muted">
                  Descrii produsul în cuvintele tale, iar platforma caută creatorii cu cel mai bun context.
                </p>
              </div>
            </div>
          </TiltCard>
        </Reveal>
      </li>
    </ul>
  );
}
