import { Link } from 'react-router-dom';
import { ArrowUpRight, BadgeCheck, MapPin, ShieldCheck, Wand2 } from 'lucide-react';
import type { Creator, CompatibilityScore } from '../../types';
import { CATEGORY_LABELS } from '../../lib/labels';
import { formatCompact, formatPercent, formatPrice, totalFollowers, weightedEngagement } from '../../lib/format';
import { CreatorPhoto } from './CreatorPhoto';
import { PlatformList } from './PlatformIcon';
import { CompatibilityPill } from './CompatibilityScore';

interface CreatorCardProps {
  creator: Creator;
  compatibility?: CompatibilityScore;
  showScore?: boolean;
  matchedConcepts?: string[];
  searchQuery?: string;
}

/**
 * Card creator (DESIGN.md §5): fotografie 3:4 editorială, nume, categorie, platforme, audiență, engagement, tarif și CTA.
 * Întregul card e un singur link (titlul), restul conținutului e citit în ordine de screen reader.
 */
export function CreatorCard({ creator: c, compatibility, showScore = false, matchedConcepts, searchQuery }: CreatorCardProps) {
  const followers = totalFollowers(c.platforms);
  const eng = weightedEngagement(c.platforms);
  return (
    <article className="surface-light group relative flex h-full flex-col overflow-hidden rounded-card border border-line-light bg-surface text-onlight transition-all duration-300 hover:border-primary hover:shadow-lg has-[a:focus-visible]:outline has-[a:focus-visible]:outline-[3px] has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-[color:var(--primary)]">
      <div className="relative overflow-hidden">
        <CreatorPhoto name={c.displayName} src={c.photoUrl} />
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {c.acceptsAiLicensing ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-caption font-semibold text-onlight shadow-sm">
              <Wand2 className="h-3.5 w-3.5" aria-hidden /> Licență AI
            </span>
          ) : (
            <span />
          )}
          {c.ai.postsAnalyzed >= 50 && c.ai.brandSafety >= 90 && (
            <span className="inline-flex items-center gap-1 rounded-full border border-line-light bg-surface/95 px-2.5 py-1 text-caption font-semibold text-onlight shadow-sm">
              <ShieldCheck className="h-3.5 w-3.5 text-success" aria-hidden /> {c.ai.brandSafety}%
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div>
          <h3 className="flex items-center gap-1.5 text-[17px] font-semibold leading-tight">
            <Link
              to={searchQuery ? `/@${c.username}?q=${encodeURIComponent(searchQuery)}` : `/@${c.username}`}
              className="after:absolute after:inset-0 after:content-[''] focus:outline-none"
            >
              {c.displayName}
            </Link>
            {c.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-onlight" aria-label="Profil verificat" />}
          </h3>
          <p className="mt-0.5 text-caption text-onlight-muted">@{c.username}</p>
        </div>

        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-caption text-onlight-muted">
          <span className="font-semibold text-onlight">{c.categories.map((k) => CATEGORY_LABELS[k]).join(' · ')}</span>
          <span className="inline-flex items-center gap-0.5">
            <MapPin className="h-3.5 w-3.5" aria-hidden />
            {c.location.city}
          </span>
        </p>

        <PlatformList platforms={c.platforms.map((p) => p.platform)} />

        <dl className="grid grid-cols-3 gap-2 rounded-control border border-line-light bg-surface-soft py-2.5 text-center">
          <div>
            <dt className="text-caption text-onlight-muted">Audiență</dt>
            <dd className="font-bold">{formatCompact(followers)}</dd>
          </div>
          <div>
            <dt className="text-caption text-onlight-muted">Engagement</dt>
            <dd className="font-bold">{formatPercent(eng)}</dd>
          </div>
          <div>
            <dt className="text-caption text-onlight-muted">De la</dt>
            <dd className="font-bold">{formatPrice(c.priceFrom)}</dd>
          </div>
        </dl>

        {matchedConcepts && matchedConcepts.length > 0 && (
          <p className="text-caption text-onlight-muted">
            Potrivire pe: <span className="font-semibold text-onlight">{matchedConcepts.join(', ')}</span>
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line-light pt-3">
          {showScore ? <CompatibilityPill score={compatibility} /> : <span className="text-caption text-onlight-muted">Tarif transparent</span>}
          <span className="inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 group-hover:underline" aria-hidden="true">
            Vezi profilul
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </article>
  );
}

export function CreatorCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border border-line-light bg-surface" aria-hidden>
      <div className="skeleton aspect-portrait w-full rounded-none" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-5 w-2/3" />
        <div className="skeleton h-4 w-1/3" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-12 w-full" />
      </div>
    </div>
  );
}

export function CreatorGrid({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <ul aria-label={label} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 lg:gap-6 [&>li]:min-w-0">
      {children}
    </ul>
  );
}
