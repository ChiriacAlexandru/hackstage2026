import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BadgeCheck, Mic, Pause, Play, ShieldCheck, Sparkles, Wand2 } from 'lucide-react';
import { demoStore, useDemoStore } from '@/core/demoStore';
import { useSession } from '@/core/session';
import { Avatar } from '@/shared/components/Avatar';
import { cn } from '@/shared/components/cn';
import { formatCompact, formatPercent, totalFollowers, weightedEngagement } from '../../shared/lib/format';
import { CATEGORY_LABELS } from '../../shared/lib/labels';

const SCRIPT_PREVIEWS: Record<string, { score: number; script: string }> = {
  'ana.demo': {
    score: 94,
    script: '„Dimineața prefer o rutină simplă: două picături de Ser cu Vitamina C 15%, apoi SPF 50 invizibil.”',
  },
  'andreea.glow': {
    score: 89,
    script: '„Fără filtre, textură lejeră sub machiaj și ingrediente testate clinic pentru ten sensibil.”',
  },
  'tudor.tech': {
    score: 91,
    script: '„Autonomie reală de 14 ore și încărcare rapidă — exact ce ai nevoie între două zboruri.”',
  },
};

const EQ_HEIGHTS = [38, 72, 54, 92, 64, 86, 48, 78, 60, 95, 52, 68];

/** Scenă 3D multi-layer pentru Hero cu selector de creatori, previzualizare voce AI și straturi la adâncimi Z diferite. */
export function HeroCard3D() {
  useDemoStore();
  const { switchRole } = useSession();
  const cardRef = useRef<HTMLDivElement>(null);

  const creators = useMemo(() => {
    const all = demoStore.getPublicCreators();
    const preferred = ['ana.demo', 'andreea.glow', 'tudor.tech']
      .map((u) => all.find((c) => c.username === u))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
    return preferred.length >= 3 ? preferred : all.filter((c) => c.acceptsAiLicensing).slice(0, 3);
  }, []);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const active = creators[selectedIdx] ?? creators[0];
  if (!active) return null;

  const meta = SCRIPT_PREVIEWS[active.username] ?? {
    score: 88,
    script: `„${active.bio.slice(0, 96)}${active.bio.length > 96 ? '…' : ''}”`,
  };
  const followers = totalFollowers(active.platforms);
  const eng = weightedEngagement(active.platforms);
  const circumference = 2 * Math.PI * 18;
  const dashOffset = circumference * (1 - meta.score / 100);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    setTilt({
      rx: Number(((0.5 - py) * 10).toFixed(2)),
      ry: Number(((px - 0.5) * 12).toFixed(2)),
      active: true,
    });
  };

  const onLeave = () => setTilt({ rx: 0, ry: 0, active: false });

  return (
    <div className="mx-auto w-full max-w-[460px]">
      <div
        ref={cardRef}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className="perspective-stage relative py-4 sm:px-4"
      >
        <div
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transition: tilt.active ? 'transform 90ms ease-out' : 'transform 320ms ease-out',
          }}
          className="preserve-3d relative"
        >
          {/* Strat fundal 3D (Z negativ) */}
          <div
            aria-hidden="true"
            style={{ transform: 'translateZ(-24px) rotate(-2.5deg)' }}
            className="absolute inset-x-3 inset-y-2 rounded-card border border-line-dark bg-canvas-soft/90"
          />

          {/* Strat flotant sus-dreapta: Licență aprobată */}
          <div
            style={{ transform: 'translateZ(48px)' }}
            className="animate-float-slow surface-light absolute -top-3 right-0 z-20 hidden rounded-card border border-line-light bg-surface px-3.5 py-2.5 text-onlight shadow-lg sm:block"
          >
            <p className="flex items-center gap-2 text-caption font-semibold">
              <ShieldCheck className="h-4 w-4 text-success" aria-hidden />
              Licență AI aprobată
            </p>
          </div>

          {/* Strat principal card talent */}
          <div
            style={{ transform: 'translateZ(18px)' }}
            className="relative z-10 rounded-card border border-line-dark bg-canvas-soft p-5 text-ondark shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar name={active.displayName} size={52} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="truncate text-[18px] font-bold text-ondark">{active.displayName}</h2>
                    {active.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-label="Profil verificat" />}
                  </div>
                  <p className="truncate text-caption text-ondark-muted">
                    @{active.username} · {active.categories.slice(0, 2).map((c) => CATEGORY_LABELS[c]).join(' · ')}
                  </p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-caption font-semibold text-onlight">
                <Wand2 className="h-3.5 w-3.5" aria-hidden />
                AI Twin
              </span>
            </div>

            <dl className="mt-4 grid grid-cols-3 gap-2 rounded-control border border-line-dark bg-canvas/70 p-3 text-center">
              <div>
                <dt className="text-caption text-ondark-muted">Audiență</dt>
                <dd className="text-[15px] font-bold">{formatCompact(followers)}</dd>
              </div>
              <div>
                <dt className="text-caption text-ondark-muted">Engagement</dt>
                <dd className="text-[15px] font-bold">{formatPercent(eng)}</dd>
              </div>
              <div>
                <dt className="text-caption text-ondark-muted">Compatibilitate</dt>
                <dd className="text-[15px] font-bold text-primary">{meta.score}%</dd>
              </div>
            </dl>

            {/* Mini player interactiv AI Voice & Script */}
            <div className="mt-4 rounded-control border border-line-dark bg-canvas p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-caption font-semibold text-primary">
                  <Mic className="h-3.5 w-3.5" aria-hidden />
                  Previzualizare voce AI · Generat cu AI
                </span>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? 'Oprește previzualizarea vocii' : 'Redă previzualizarea vocii'}
                  aria-pressed={playing}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-3 text-caption font-semibold text-onlight transition-colors hover:bg-primary-hover"
                >
                  {playing ? <Pause className="h-3.5 w-3.5" aria-hidden /> : <Play className="h-3.5 w-3.5" aria-hidden />}
                  {playing ? 'Pauză' : 'Redă demo'}
                </button>
              </div>

              <div className="mt-3 flex h-8 items-end gap-1" aria-hidden="true">
                {EQ_HEIGHTS.map((h, i) => (
                  <span
                    key={i}
                    style={{
                      height: `${h}%`,
                      animationDelay: `${i * 75}ms`,
                      transformOrigin: 'bottom',
                    }}
                    className={cn(
                      'flex-1 rounded-full bg-primary transition-opacity',
                      playing ? 'animate-eq opacity-100' : 'opacity-45',
                    )}
                  />
                ))}
              </div>

              <p className="mt-2.5 text-caption leading-relaxed text-ondark-muted">{meta.script}</p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-1">
              <Link
                to={`/@${active.username}`}
                className="inline-flex min-h-10 items-center gap-1 text-caption font-semibold text-ondark underline-offset-4 hover:text-primary hover:underline"
              >
                Vezi profilul public <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                to={`/brand/ai-studio?creator=${encodeURIComponent(active.id)}`}
                onClick={() => switchRole('brand')}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-control border border-line-dark bg-canvas px-3 text-caption font-semibold text-ondark transition-colors hover:border-primary hover:text-primary"
              >
                <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden />
                Testează în AI Studio
              </Link>
            </div>
          </div>

          {/* Strat flotant jos-stânga: Scor compatibilitate cu inel SVG */}
          <div
            style={{ transform: 'translateZ(64px)' }}
            className="animate-float-delayed surface-light -bottom-4 left-0 z-20 mt-3 flex items-center gap-3 rounded-card border border-line-light bg-surface p-3.5 text-onlight shadow-lg sm:absolute sm:mt-0 sm:w-60"
          >
            <svg viewBox="0 0 44 44" className="h-12 w-12 shrink-0 -rotate-90" aria-hidden="true">
              <circle cx="22" cy="22" r="18" fill="none" stroke="var(--border-light)" strokeWidth="4" />
              <circle
                cx="22"
                cy="22"
                r="18"
                fill="none"
                stroke="var(--text-on-light)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="min-w-0">
              <p className="text-caption font-semibold text-onlight">Potrivire estimată {meta.score}%</p>
              <p className="truncate text-caption text-onlight-muted">Conținut · audiență · ton</p>
            </div>
          </div>
        </div>
      </div>

      {/* Selector rapid creatori pe scenă */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:mt-8" role="group" aria-label="Selectează creatorul din previzualizare">
        {creators.map((c, idx) => {
          const isCurrent = idx === selectedIdx;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setSelectedIdx(idx);
                setPlaying(false);
              }}
              aria-pressed={isCurrent}
              className={cn(
                'min-h-10 rounded-full border px-3.5 text-caption font-semibold transition-colors',
                isCurrent
                  ? 'border-primary bg-primary text-onlight'
                  : 'border-line-dark bg-canvas-soft text-ondark-muted hover:border-primary hover:text-ondark',
              )}
            >
              @{c.username}
            </button>
          );
        })}
      </div>
    </div>
  );
}
