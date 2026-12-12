import { Link } from 'react-router-dom';
import { CheckCircle2, Heart, Image as ImageIcon, MessageSquare, Mic, Sparkles, Wand2 } from 'lucide-react';
import { fmtMoney, fmtNum } from '@/config/app';
import { Avatar, Badge, Button, Card, LinkButton } from '@/shared/components';
import type { BrandInfluencer, Platform } from '../api/types';

export const platformLabel: Record<Platform, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  facebook: 'Facebook',
};

export function InfluencerCard({
  creator,
  onToggleFavorite,
  showMatchDetails = false,
}: {
  creator: BrandInfluencer;
  onToggleFavorite: (id: string) => void;
  showMatchDetails?: boolean;
}) {
  return (
    <Card className="flex flex-col overflow-hidden p-0!">
      <div className="relative flex aspect-[4/3] items-center justify-center bg-primary-light">
        <Avatar name={creator.name} size={76} />
        <button
          type="button"
          onClick={() => onToggleFavorite(creator.id)}
          aria-pressed={creator.favorite}
          aria-label={creator.favorite ? `Elimină ${creator.name} din salvați` : `Salvează ${creator.name}`}
          className="absolute right-3 top-3 inline-flex size-10 items-center justify-center rounded-full bg-surface text-on-light transition-ui hover:bg-surface-secondary"
        >
          <Heart size={18} className={creator.favorite ? 'fill-error text-error' : ''} aria-hidden />
        </button>
        {creator.matchScore !== undefined && creator.matchConfidence !== 'insufficient' && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-pill bg-background px-2.5 py-1 text-caption font-semibold text-on-dark">
            <Sparkles size={14} className="text-primary" aria-hidden />
            Potrivire {creator.matchScore}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <div className="flex items-center gap-1.5">
            <h2 className="truncate text-h3 font-semibold">
              <Link to={`/@${creator.handle.replace(/^@/, '')}`} className="hover:underline underline-offset-4">
                {creator.name}
              </Link>
            </h2>
            {creator.verified && <CheckCircle2 size={16} className="shrink-0 text-success" aria-label="Creator verificat" />}
          </div>
          <p className="text-caption text-muted-light">{creator.handle} · {creator.location}</p>
        </div>

        <p className="line-clamp-2 text-body text-muted-light">{creator.bio}</p>

        <div className="flex flex-wrap gap-1.5">
          {creator.categories.map((c) => <Badge key={c} icon={false}>{c}</Badge>)}
          {creator.platforms.map((p) => <Badge key={p} status="neutral" icon={false}>{platformLabel[p]}</Badge>)}
        </div>

        <dl className="grid grid-cols-3 gap-2 rounded-control bg-surface-secondary p-3 text-center">
          <div>
            <dt className="text-caption text-muted-light">Audiență</dt>
            <dd className="font-bold">{fmtNum(creator.followers)}</dd>
          </div>
          <div>
            <dt className="text-caption text-muted-light">Engagement</dt>
            <dd className="font-bold">{creator.engagementRate}%</dd>
          </div>
          <div>
            <dt className="text-caption text-muted-light">De la</dt>
            <dd className="font-bold">{fmtMoney(creator.startingRate)}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center gap-2 text-caption">
          {creator.aiLicensingAvailable ? (
            <>
              <Badge status="success" icon={false}>Licențiere AI disponibilă</Badge>
              {creator.usesImage && <span className="inline-flex items-center gap-1 text-muted-light"><ImageIcon size={14} aria-hidden />Imagine</span>}
              {creator.usesVoice && <span className="inline-flex items-center gap-1 text-muted-light"><Mic size={14} aria-hidden />Voce</span>}
            </>
          ) : (
            <Badge status="neutral" icon={false}>Doar colaborări clasice</Badge>
          )}
        </div>

        {showMatchDetails && (
          <div className="rounded-control border border-border-light bg-surface-secondary p-3">
            <p className="text-caption font-semibold">De ce se potrivește</p>
            <ul className="mt-1.5 space-y-1 text-caption text-muted-light">
              {creator.matchReasons.map((reason) => (
                <li key={reason}>• {reason}</li>
              ))}
            </ul>
            <p className="mt-2 text-caption text-muted-light">
              Scor orientativ pe baza datelor publice și de audiență — nu reprezintă randament garantat.
            </p>
          </div>
        )}

        <div className="mt-auto flex flex-wrap gap-2 border-t border-border-light pt-3">
          <LinkButton to={`/brand/messages?creator=${encodeURIComponent(creator.handle.replace(/^@/, ''))}`} size="sm" variant="secondary" icon={<MessageSquare size={16} aria-hidden />}>
            Mesaj ({creator.messageCostCredits} cr.)
          </LinkButton>
          {creator.aiLicensingAvailable ? (
            <LinkButton to={`/brand/ai-studio?creator=${encodeURIComponent(creator.id)}`} size="sm" icon={<Wand2 size={16} aria-hidden />}>
              AI Studio
            </LinkButton>
          ) : (
            <LinkButton to={`/brand/campaigns/new?creator=${encodeURIComponent(creator.id)}`} size="sm">
              Invită în campanie
            </LinkButton>
          )}
        </div>
      </div>
    </Card>
  );
}

export function FavoriteButton({ active, onClick }: { active: boolean; onClick: () => void }) {
  return (
    <Button variant="secondary" size="sm" onClick={onClick} icon={<Heart size={16} className={active ? 'fill-error text-error' : ''} aria-hidden />}>
      {active ? 'Salvat' : 'Salvează'}
    </Button>
  );
}
