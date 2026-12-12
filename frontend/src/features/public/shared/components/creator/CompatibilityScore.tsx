import { Info, Sparkles } from 'lucide-react'
import type { CompatibilityScore as Score } from '../../types'
import { cn } from '@/shared/components/cn'

/** Eticheta textuală însoțește mereu valoarea (nu doar culoarea). */
export function scoreLabel(v: number) {
  if (v >= 85) return 'Potrivire foarte bună'
  if (v >= 70) return 'Potrivire bună'
  if (v >= 55) return 'Potrivire moderată'
  return 'Potrivire scăzută'
}

const DISCLAIMER = 'Estimare AI pe baza conținutului și audienței. Nu garantează randamentul campaniei.'

/** Variantă compactă pentru card. Nu se afișează nimic fals: lipsă date => mesaj explicit. */
export function CompatibilityPill({ score }: { score?: Score }) {
  if (!score) {
    return (
      <span className="inline-flex items-center gap-1 text-caption text-onlight-muted">
        <Info className="h-3.5 w-3.5" aria-hidden /> Scor AI: date insuficiente
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-2.5 py-1 text-caption font-semibold text-ondark" title={DISCLAIMER}>
      <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden />
      <span>{score.overall}% compatibil</span>
      <span className="sr-only">. {scoreLabel(score.overall)}. {DISCLAIMER}</span>
    </span>
  )
}

/** Variantă detaliată cu defalcare și motive (pentru profil / panou de rezultat). */
export function CompatibilityBreakdown({ score, className }: { score: Score; className?: string }) {
  return (
    <section className={cn('surface-light rounded-card border border-line-light bg-surface p-5 text-onlight', className)} aria-labelledby="compat-title">
      <div className="flex items-center justify-between gap-3">
        <h3 id="compat-title" className="flex items-center gap-2 text-[16px] font-semibold">
          <Sparkles className="h-5 w-5" aria-hidden /> Compatibilitate cu căutarea ta
        </h3>
        <span className="text-2xl font-bold">{score.overall}%</span>
      </div>
      <p className="mt-1 text-caption font-semibold">{scoreLabel(score.overall)}</p>
      <dl className="mt-4 space-y-3">
        {score.breakdown.map((b) => (
          <div key={b.label} className="grid grid-cols-[1fr_auto] gap-y-1 text-caption">
            <dt>{b.label}</dt>
            <dd className="font-semibold">{b.value}%</dd>
            <dd className="col-span-2 h-2 rounded-full bg-surface-soft" aria-hidden>
              <span className="block h-2 rounded-full bg-canvas" style={{ width: `${b.value}%` }} />
            </dd>
          </div>
        ))}
      </dl>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-caption text-onlight-muted">
        {score.reasons.map((r) => <li key={r}>{r}</li>)}
      </ul>
      <p className="mt-4 flex items-start gap-1.5 text-caption text-onlight-muted">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /> {DISCLAIMER}
      </p>
    </section>
  )
}
