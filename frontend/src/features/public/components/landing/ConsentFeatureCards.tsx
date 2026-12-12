import { Ban, CheckCircle2, Coins, ShieldCheck, Wand2 } from 'lucide-react';
import { Reveal } from './Reveal';
import { TiltCard } from './TiltCard';

/** 3 plăci albe 3D extrudate (`card-3d-light`) aranjate în trepte 3D pentru secțiunea „Consimțământ și control”. */
export function ConsentFeatureCards() {
  return (
    <ul className="grid gap-5">
      <li className="lg:pr-8">
        <Reveal delayMs={0}>
          <TiltCard maxTilt={5}>
            <div className="card-3d-light surface-light rounded-card border border-line-light bg-surface p-5 text-onlight">
              <div className="flex gap-4">
                <span className="z-layer-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-primary-light shadow-sm">
                  <Ban className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                </span>
                <div className="z-layer-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold">Categorii blocate</h3>
                    <span className="z-layer-2 rounded-full bg-surface-soft px-2.5 py-0.5 text-caption font-semibold text-error shadow-xs">
                      Blocat automat
                    </span>
                  </div>
                  <p className="mt-1 text-[15px] text-onlight-muted">
                    Ex.: jocuri de noroc, alcool, crypto. Nimeni nu poate genera astfel de reclame cu imaginea ta.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {['Jocuri de noroc', 'Alcool', 'Crypto'].map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full border border-line-light bg-surface-soft px-2.5 py-0.5 text-caption font-medium text-onlight"
                      >
                        <Ban className="h-3 w-3 text-error" aria-hidden />
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </TiltCard>
        </Reveal>
      </li>

      <li className="lg:px-4">
        <Reveal delayMs={80}>
          <TiltCard maxTilt={5}>
            <div className="card-3d-light surface-light rounded-card border border-line-light bg-surface p-5 text-onlight">
              <div className="flex gap-4">
                <span className="z-layer-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-primary-light shadow-sm">
                  <Wand2 className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                </span>
                <div className="z-layer-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold">Câștig din licențiere</h3>
                    <span className="z-layer-2 rounded-full bg-primary-light px-2.5 py-0.5 text-caption font-semibold text-onlight shadow-xs">
                      85% net creator
                    </span>
                  </div>
                  <p className="mt-1 text-[15px] text-onlight-muted">
                    Primești bani pentru reclame fără să filmezi fiecare material.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 text-caption font-medium text-onlight-muted">
                    <span className="inline-flex items-center gap-1 rounded-control bg-surface-soft px-2.5 py-1 text-onlight">
                      <CheckCircle2 className="h-3.5 w-3.5 text-success" aria-hidden /> 0 ore filmare
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-control bg-surface-soft px-2.5 py-1 text-onlight">
                      <ShieldCheck className="h-3.5 w-3.5 text-success" aria-hidden /> Plată escrow
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </TiltCard>
        </Reveal>
      </li>

      <li className="lg:pl-8">
        <Reveal delayMs={160}>
          <TiltCard maxTilt={5}>
            <div className="card-3d-light surface-light rounded-card border border-line-light bg-surface p-5 text-onlight">
              <div className="flex gap-4">
                <span className="z-layer-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-primary-light shadow-sm">
                  <Coins className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                </span>
                <div className="z-layer-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold">Mesaje doar de la clienți reali</h3>
                    <span className="z-layer-2 rounded-full bg-surface-soft px-2.5 py-0.5 text-caption font-semibold text-success shadow-xs">
                      Zero spam
                    </span>
                  </div>
                  <p className="mt-1 text-[15px] text-onlight-muted">
                    Brandurile folosesc credite ca să te contacteze, așa că inbox-ul rămâne curat.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 rounded-control border border-line-light bg-surface-soft px-3 py-1.5 text-caption">
                    <span className="font-semibold text-onlight">5 credite confirmate</span>
                    <span className="text-onlight-muted">· Brand verificat · Răspuns gratuit</span>
                  </div>
                </div>
              </div>
            </div>
          </TiltCard>
        </Reveal>
      </li>
    </ul>
  );
}
