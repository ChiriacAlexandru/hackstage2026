import {
  AlertCircle,
  ArrowRight,
  Check,
  Download,
  Pencil,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { fmtMoney } from '@/config/app';
import { Avatar, Button, buttonClass, LinkButton } from '@/shared/components';
import type { BrandCampaign, BrandInfluencer, BrandProduct } from '../api/types';
import { platformLabel } from '../pages/_shared';
import { type AdvertisementScript, type Eligibility, type VideoJob, videoFileUrl } from './api';
import { FORMATS, LANGUAGES, STYLES } from './GuidedChoices';
import type { StudioDraft } from './guided-draft';
import { StudioMotion } from './StudioMotion';

const storyFields = [
  {
    field: 'message',
    label: 'Mesajul principal',
    placeholder: 'Ce vrei să își amintească oamenii după ce văd reclama?',
    limit: 10000,
    rows: 4,
  },
  {
    field: 'audience',
    label: 'Publicul țintă',
    placeholder: 'Cui i se adresează reclama?',
    limit: 3000,
    rows: 2,
  },
  {
    field: 'benefits',
    label: 'Beneficiile produsului',
    placeholder: 'Ce merită pus în evidență?',
    limit: 3000,
    rows: 2,
  },
  {
    field: 'cta',
    label: 'Îndemn la acțiune',
    placeholder: 'De exemplu, „Descoperă colecția”',
    limit: 500,
    rows: 1,
  },
  {
    field: 'instructions',
    label: 'Alte indicații (opțional)',
    placeholder: 'Detalii de inclus sau de evitat',
    limit: 3000,
    rows: 2,
  },
] as const;

export function StoryFields({
  draft,
  invalid,
  disabled,
  update,
}: {
  draft: StudioDraft;
  invalid: boolean;
  disabled: boolean;
  update: (change: Partial<StudioDraft>) => void;
}) {
  return (
    <div className="studio-story-fields">
      {storyFields.map(({ field, label, placeholder, limit, rows }) => (
        <label key={field} className="studio-field" data-story={field}>
          <span>{label}</span>
          {rows === 1 ? (
            <input
              value={draft[field]}
              maxLength={limit}
              placeholder={placeholder}
              disabled={disabled}
              onChange={(event) => update({ [field]: event.target.value })}
            />
          ) : (
            <textarea
              required={field === 'message'}
              aria-invalid={(field === 'message' && invalid) || undefined}
              rows={rows}
              value={draft[field]}
              maxLength={limit}
              placeholder={placeholder}
              disabled={disabled}
              onChange={(event) => update({ [field]: event.target.value })}
            />
          )}
        </label>
      ))}
    </div>
  );
}

export function ScriptPage({
  script,
  dialogue,
  onEdit,
}: {
  script: AdvertisementScript;
  dialogue?: string[];
  onEdit?: (dialogue: string[]) => void;
}) {
  return (
    <article className="studio-script">
      <header>
        <h3>{script.title}</h3>
        <p>{script.summary}</p>
      </header>
      <ol className="studio-scenes">
        {script.scenes.map((scene, index) => (
          <li key={scene.sceneNumber} style={{ animationDelay: `${Math.min(index, 6) * 65}ms` }}>
            <span className="studio-scene-time">
              {scene.startSecond}–{scene.endSecond} s
            </span>
            <div>
              <p>{scene.description}</p>
              {dialogue && onEdit ? (
                <label className="studio-field">
                  <span>{`Text rostit în scena ${scene.sceneNumber}`}</span>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={dialogue[index] || ''}
                    onChange={(event) => {
                      onEdit(dialogue.map((line, i) => (i === index ? event.target.value : line)));
                    }}
                  />
                </label>
              ) : (
                scene.dialogue && <blockquote>{scene.dialogue}</blockquote>
              )}
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}

export function ReviewSummary({
  draft,
  product,
  creator,
  campaign,
  script,
}: {
  draft: StudioDraft;
  product?: BrandProduct;
  creator?: BrandInfluencer;
  campaign?: BrandCampaign;
  script: AdvertisementScript;
}) {
  const reservedFee = campaign?.creators.find(
    (item) => item.id === draft.creatorId && item.role === 'Licență AI',
  )?.fee;
  const fee = reservedFee || creator?.aiLicensingRate;
  return (
    <>
      <div className="studio-summary-pair">
        <div>
          {product?.imageUrl && (
            <img className="studio-summary-photo" src={product.imageUrl} alt="" />
          )}
          <span>
            <small>Produs</small>
            <strong>{product?.name || campaign?.productName}</strong>
          </span>
        </div>
        <div>
          {creator && <Avatar name={creator.name} src={creator.avatar || undefined} size={44} />}
          <span>
            <small>Creator</small>
            <strong>
              {creator?.name ||
                campaign?.creators.find((item) => item.id === draft.creatorId)?.name}
            </strong>
          </span>
        </div>
      </div>
      <dl className="studio-summary-details">
        <div>
          <dt>Stil și atmosferă</dt>
          <dd>
            {STYLES.find((style) => style.value === draft.style)?.label || draft.style}
            {draft.tone && ` · ${draft.tone}`}
          </dd>
        </div>
        <div>
          <dt>Format și durată</dt>
          <dd>
            {FORMATS.find(([id]) => id === draft.format)?.[1]} {draft.format} · {draft.duration} sec
          </dd>
        </div>
        <div>
          <dt>Canal și limbă</dt>
          <dd>
            {platformLabel[draft.platform]} ·{' '}
            {LANGUAGES.find(([id]) => id === draft.language)?.[1] || draft.language}
          </dd>
        </div>
        {fee != null && (
          <div>
            <dt>Tarif creator</dt>
            <dd>{fmtMoney(fee)}</dd>
          </div>
        )}
      </dl>
      <details className="studio-details" open>
        <summary>Scenariul reclamei</summary>
        <ScriptPage script={script} />
      </details>
    </>
  );
}

type ConsentView = {
  title: string;
  message: string;
  kind: 'ready' | 'send' | 'pending' | 'blocked' | 'checking';
};

function consentView(eligibility: Eligibility | null, collaborationId: string): ConsentView {
  if (!collaborationId)
    return {
      title: 'Cere acordul creatorului',
      message:
        'Creatorul primește invitația și poate aproba folosirea imaginii, a vocii și a scenariului.',
      kind: 'send',
    };
  if (!eligibility)
    return { title: 'Verificăm acordul creatorului…', message: '', kind: 'checking' };
  if (eligibility.allowed)
    return {
      title: 'Creatorul a aprobat reclama',
      message: 'Poți începe producția videoclipului.',
      kind: 'ready',
    };
  switch (eligibility.reason) {
    case 'INFLUENCER_NOT_ACCEPTED':
      if (eligibility.approvalRequested === false)
        return {
          title: 'Cere aprobarea reclamei',
          message:
            'Creatorul poate aproba scenariul după ce acceptă invitația și acordă permisiunile.',
          kind: 'send',
        };
      return {
        title: 'Așteptăm răspunsul creatorului',
        message: 'Creatorul trebuie să accepte invitația. Poți reveni aici oricând.',
        kind: 'pending',
      };
    case 'CONSENT_REQUIRED':
    case 'CONSENT_SCOPE_CHANGED':
      if (eligibility.approvalRequested === false)
        return {
          title: 'Cere aprobarea reclamei',
          message:
            'Creatorul poate aproba scenariul după ce acordă permisiunile pentru imagine și voce.',
          kind: 'send',
        };
      return {
        title: 'Așteptăm acordul pentru imagine și voce',
        message: 'Creatorul a acceptat invitația și poate acorda permisiunile din contul său.',
        kind: 'pending',
      };
    case 'SCRIPT_APPROVAL_PENDING':
      return {
        title: 'Scenariul este în așteptarea aprobării',
        message: 'După aprobarea creatorului, poți începe producția. Poți reveni aici oricând.',
        kind: 'pending',
      };
    case 'SCRIPT_APPROVAL_REQUIRED':
      return {
        title: 'Cere aprobarea scenariului',
        message: 'Creatorul trebuie să aprobe această versiune înainte de producție.',
        kind: 'send',
      };
    case 'CAMPAIGN_NOT_STARTED':
      return eligibility.approvalRequested
        ? {
            title: 'Campania nu a început',
            message: 'Creatorul va putea aproba scenariul după începerea campaniei.',
            kind: 'pending',
          }
        : {
            title: 'Cere aprobarea scenariului',
            message: 'Creatorul va putea răspunde după începerea campaniei.',
            kind: 'send',
          };
    case 'SCRIPT_APPROVAL_REJECTED':
      return {
        title: 'Creatorul a respins scenariul',
        message:
          eligibility.rejectionReason ||
          'Revizuiește scenariul și trimite versiunea nouă spre aprobare.',
        kind: 'blocked',
      };
    case 'INFLUENCER_DECLINED':
      return {
        title: 'Creatorul a refuzat invitația',
        message: 'Poți alege alt creator.',
        kind: 'blocked',
      };
    default:
      return {
        title: 'Acordul trebuie verificat',
        message: eligibility.message || 'Deschide campania pentru detalii.',
        kind: 'blocked',
      };
  }
}

export function ConsentPanel({
  eligibility,
  collaborationId,
  campaignId,
  job,
  busy,
  sent,
  onRequest,
  onVideo,
  onCreator,
  onStory,
  onOpenVideo,
}: {
  eligibility: Eligibility | null;
  collaborationId: string;
  campaignId: string;
  job: VideoJob | null;
  busy: string;
  sent: boolean;
  onRequest: () => void;
  onVideo: () => void;
  onCreator: () => void;
  onStory: () => void;
  onOpenVideo: () => void;
}) {
  const view = consentView(eligibility, collaborationId);
  const existingVideo =
    job && job.status !== 'FAILED' && (job.status !== 'READY' || eligibility?.allowed);
  return (
    <section className="studio-consent" data-kind={view.kind} aria-label="Acordul creatorului">
      {(view.kind === 'pending' || sent) && (
        <div className="studio-consent-art" data-sent={sent}>
          {view.kind === 'pending' && <StudioMotion kind="pending" />}
          {sent && <StudioMotion kind="envelope" />}
        </div>
      )}
      <div className="studio-consent-body">
        <div role="status" aria-live="polite">
          <h3>{view.title}</h3>
          {view.message && <p>{view.message}</p>}
        </div>
        {sent && (
          <p className="studio-sent" role="status">
            <Check size={16} aria-hidden /> Cererea a fost trimisă.
          </p>
        )}
        {existingVideo ? (
          <Button tone="dark" icon={<ArrowRight size={17} aria-hidden />} onClick={onOpenVideo}>
            {job.status === 'READY' ? 'Vezi reclama' : 'Vezi stadiul reclamei'}
          </Button>
        ) : view.kind === 'ready' ? (
          <Button
            tone="dark"
            loading={busy === 'video'}
            icon={<Sparkles size={17} aria-hidden />}
            onClick={onVideo}
          >
            {job?.status === 'FAILED' ? 'Reîncearcă generarea' : 'Generează video'}
          </Button>
        ) : view.kind === 'send' ? (
          <Button
            tone="dark"
            loading={busy === 'consent'}
            icon={<Send size={17} aria-hidden />}
            onClick={onRequest}
          >
            Trimite cererea de aprobare
          </Button>
        ) : eligibility?.reason === 'INFLUENCER_DECLINED' ? (
          <Button tone="dark" variant="secondary" onClick={onCreator}>
            Alege alt creator
          </Button>
        ) : eligibility?.reason === 'SCRIPT_APPROVAL_REJECTED' ||
          eligibility?.reason === 'SCRIPT_OUTDATED' ? (
          <Button tone="dark" variant="secondary" onClick={onStory}>
            Revizuiește scenariul
          </Button>
        ) : view.kind === 'blocked' && campaignId ? (
          <LinkButton tone="dark" variant="secondary" to={`/brand/campaigns/${campaignId}`}>
            Deschide campania
          </LinkButton>
        ) : null}
      </div>
    </section>
  );
}

const videoStages: Record<NonNullable<VideoJob['stage']>, string> = {
  QUEUED: 'Reclama a intrat în coadă.',
  PREPARING: 'Pregătim direcția creativă…',
  VOICE: 'Dăm viață vocii creatorului…',
  IMAGE: 'Creăm cadrul vizual…',
  VIDEO: 'Generăm videoclipul…',
  FINALIZING: 'Adăugăm ultimele retușuri…',
  COMPLETE: 'Reclama este gata.',
  FAILED: 'Generarea s-a oprit.',
};

export function VideoStage({
  job,
  eligibility,
  transcript,
  busy,
  onRetry,
  onReview,
  onRevise,
}: {
  job: VideoJob | null;
  eligibility: Eligibility | null;
  transcript?: string;
  busy: string;
  onRetry: () => void;
  onReview: () => void;
  onRevise: () => void;
}) {
  const allowed = !!eligibility?.allowed;
  const stage =
    job?.stage ??
    (job?.status === 'PENDING'
      ? 'QUEUED'
      : job?.status === 'PREPARING'
        ? 'PREPARING'
        : job?.status === 'RENDERING'
          ? 'VIDEO'
          : job?.status === 'FAILED'
            ? 'FAILED'
            : undefined);
  if (job?.status === 'READY' && allowed)
    return (
      <div className="studio-player">
        <p className="studio-finished" role="status">
          <Check size={16} aria-hidden />{' '}
          {job.reviewStatus === 'approved'
            ? 'Videoclip aprobat.'
            : job.reviewStatus === 'rejected'
              ? 'Videoclip respins. Revizuiește reclama.'
              : 'Videoclip trimis influencerului spre aprobare.'}{' '}
          Conținut generat cu AI.
        </p>
        <video
          src={videoFileUrl(job.id)}
          controls
          playsInline
          preload="metadata"
          controlsList={job.reviewStatus === 'approved' ? undefined : 'nodownload'}
          aria-label="Previzualizarea reclamei"
        />
        <div className="studio-inline-actions">
          {job.reviewStatus === 'approved' && (
            <a
              href={videoFileUrl(job.id, true)}
              download="reclama.mp4"
              className={buttonClass('primary', 'dark')}
            >
              <Download size={17} aria-hidden /> Descarcă reclama
            </a>
          )}
          <Button
            tone="dark"
            variant="secondary"
            icon={<Pencil size={16} aria-hidden />}
            onClick={onRevise}
          >
            Revizuiește scenariul
          </Button>
        </div>
        {transcript && (
          <details className="studio-details studio-transcript">
            <summary>Textul reclamei</summary>
            <p>{transcript}</p>
          </details>
        )}
      </div>
    );
  const finishedWithoutConsent = job?.status === 'READY' && !allowed;
  return (
    <div className="studio-video-stage">
      {stage && (
        <div className="studio-video-art">
          <StudioMotion key={stage} kind={stage} />
        </div>
      )}
      <p role="status" aria-live="polite">
        {finishedWithoutConsent
          ? eligibility?.message || 'Verificăm dacă aprobarea mai este valabilă…'
          : stage
            ? videoStages[stage]
            : 'Verificăm stadiul reclamei…'}
      </p>
      {job?.status === 'FAILED' && (
        <>
          <p role="alert" className="studio-error">
            <AlertCircle size={16} aria-hidden />{' '}
            {allowed
              ? job.errorMessage || 'Producția s-a oprit. Poți încerca din nou.'
              : eligibility?.message || 'Nu am putut genera videoclipul.'}
          </p>
          <Button
            tone="dark"
            loading={busy === 'video'}
            icon={<RotateCcw size={16} aria-hidden />}
            onClick={allowed ? onRetry : onReview}
          >
            {allowed ? 'Reîncearcă generarea' : 'Verifică acordul'}
          </Button>
        </>
      )}
      {!job && (
        <Button tone="dark" variant="secondary" onClick={onReview}>
          Înapoi la rezumat
        </Button>
      )}
      {finishedWithoutConsent && (
        <Button tone="dark" variant="secondary" onClick={onReview}>
          Verifică acordul
        </Button>
      )}
    </div>
  );
}
