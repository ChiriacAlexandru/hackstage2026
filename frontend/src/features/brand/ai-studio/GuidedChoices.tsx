import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Check, ImageIcon, Package, Plus, Search, Sparkles } from 'lucide-react';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { fmtMoney } from '@/config/app';
import { Avatar, Button, ResourceView } from '@/shared/components';
import { cn } from '@/shared/components/cn';
import type { ResourceStatus } from '@/shared/hooks/useResource';
import type { BrandCampaign, BrandInfluencer, BrandProduct, Platform } from '../api/types';
import { platformLabel } from '../pages/_shared';
import type { StudioDraft } from './guided-draft';

gsap.registerPlugin(Flip);

export const STYLES = [
  {
    value: 'Realistic UGC',
    label: 'UGC autentic',
    image: 'beauty',
    mood: 'Natural, ca într-o recomandare personală.',
  },
  {
    value: 'Cinematic',
    label: 'Cinematic',
    image: 'director',
    mood: 'Lumină dramatică și cadre ample.',
  },
  {
    value: 'Lifestyle',
    label: 'Lifestyle',
    image: 'lifestyle',
    mood: 'Produsul în momente din viața de zi cu zi.',
  },
  {
    value: 'Product showcase',
    label: 'Prezentare de produs',
    image: 'serum',
    mood: 'Prim-planuri care scot în evidență produsul.',
  },
  {
    value: 'Storytelling',
    label: 'Poveste',
    image: 'travel',
    mood: 'O întâmplare scurtă, cu un fir narativ clar.',
  },
  {
    value: 'Humorous',
    label: 'Umor',
    image: 'smile',
    mood: 'O situație amuzantă, cu o întorsătură memorabilă.',
  },
  {
    value: 'Premium commercial',
    label: 'Reclamă premium',
    image: 'couture',
    mood: 'Un cadru elegant, cu atenție la detalii.',
  },
] as const;

const TONES = ['Natural', 'Cald', 'Energic', 'Elegant', 'Relaxat'].map(
  (value) => [value, value] as const,
);
const PLATFORMS = Object.entries(platformLabel) as [Platform, string][];
export const FORMATS = [
  ['9:16', 'Vertical'],
  ['4:5', 'Portret'],
  ['1:1', 'Pătrat'],
  ['16:9', 'Orizontal'],
] as const;
export const LANGUAGES = [
  ['ro', 'Română'],
  ['en', 'Engleză'],
  ['fr', 'Franceză'],
  ['de', 'Germană'],
  ['es', 'Spaniolă'],
  ['it', 'Italiană'],
] as const;
const DURATIONS = [15, 30, 45].map((value) => [String(value), `${value} sec`] as const);
const CONSENT_LABEL: Record<string, string> = {
  active: 'Acord de imagine și voce',
  awaiting_acceptance: 'Invitație în așteptare',
  awaiting_consent: 'Acord în așteptare',
  revoked: 'Acord revocat',
  expired: 'Acord expirat',
  cancelled: 'Colaborare anulată',
  declined: 'Invitație refuzată',
};

function ChoicePills({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly (readonly [string, string])[];
  onChange: (value: string) => void;
}) {
  const visible =
    value && !options.some(([id]) => id === value)
      ? [...options, [value, value] as const]
      : options;
  return (
    <fieldset className="studio-pills">
      <legend>{label}</legend>
      <div>
        {visible.map(([id, name]) => (
          <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>
            {name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function ProductChoices({
  products,
  campaigns,
  draft,
  status,
  error,
  reload,
  select,
  addProduct,
}: {
  products: BrandProduct[];
  campaigns: BrandCampaign[];
  draft: StudioDraft;
  status: ResourceStatus;
  error?: string;
  reload: () => void;
  select: (product: BrandProduct, campaign?: BrandCampaign) => void;
  addProduct: () => void;
}) {
  const [view, setView] = useState(draft.campaignId ? 'campaign' : 'product');
  const entries = campaigns.filter((campaign) => campaign.type !== 'classic');
  return (
    <>
      <ChoicePills
        label="Punct de plecare"
        value={view}
        options={[
          ['product', 'Produse'],
          ['campaign', 'Campanii'],
        ]}
        onChange={setView}
      />
      {view === 'product' ? (
        <div className="studio-products">
          {products
            .filter((product) => product.active || product.id === draft.productId)
            .map((product) => (
              <button
                type="button"
                className="studio-product"
                key={product.id}
                aria-pressed={!draft.campaignId && product.id === draft.productId}
                onClick={() => select(product)}
              >
                <span className="studio-thumb">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt="" />
                  ) : (
                    <Package size={22} aria-hidden />
                  )}
                </span>
                <span className="studio-product-text">
                  <strong>{product.name}</strong>
                  <small>
                    {[product.category, product.price > 0 && fmtMoney(product.price)]
                      .filter(Boolean)
                      .join(' · ')}
                  </small>
                  {product.description && <span>{product.description}</span>}
                </span>
                <span className="studio-choice-mark" aria-hidden>
                  <Check size={14} />
                </span>
              </button>
            ))}
          {!products.some((product) => product.active || product.id === draft.productId) && (
            <p className="studio-empty">Adaugă sau activează un produs pentru a începe.</p>
          )}
          <Button
            tone="dark"
            variant="ghost"
            size="sm"
            className="studio-text-link"
            icon={<Plus size={16} aria-hidden />}
            onClick={addProduct}
          >
            Adaugă un produs
          </Button>
        </div>
      ) : (
        <ResourceView status={status} error={error} reload={reload}>
          <div className="studio-products">
            {entries.map((campaign) => {
              const product = products.find((candidate) => candidate.id === campaign.productId);
              if (!product) return null;
              return (
                <button
                  type="button"
                  className="studio-product"
                  key={campaign.id}
                  aria-pressed={campaign.id === draft.campaignId}
                  onClick={() => select(product, campaign)}
                >
                  <span className="studio-thumb">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt="" />
                    ) : (
                      <Package size={22} aria-hidden />
                    )}
                  </span>
                  <span className="studio-product-text">
                    <strong>{campaign.name}</strong>
                    <small>
                      {product.name} · {campaign.status === 'draft' ? 'Ciornă' : campaign.objective}
                    </small>
                    {campaign.brief && <span>{campaign.brief}</span>}
                  </span>
                  <span className="studio-choice-mark" aria-hidden>
                    <Check size={14} />
                  </span>
                </button>
              );
            })}
            {!entries.length && (
              <p className="studio-empty">
                Campaniile pentru reclame apar aici după ce le salvezi.
              </p>
            )}
          </div>
        </ResourceView>
      )}
    </>
  );
}

function searchKey(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('ro');
}

export function CreatorChoices({
  creators,
  creatorId,
  campaign,
  status,
  error,
  reload,
  select,
}: {
  creators: BrandInfluencer[];
  creatorId: string;
  campaign?: BrandCampaign;
  status: ResourceStatus;
  error?: string;
  reload: () => void;
  select: (id: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [showAll, setShowAll] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const before = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const choices = [...creators].sort(
    (a, b) =>
      Number(b.aiLicensingAvailable) - Number(a.aiLicensingAvailable) ||
      (b.matchScore ?? 0) - (a.matchScore ?? 0) ||
      b.matchReasons.length - a.matchReasons.length ||
      a.name.localeCompare(b.name, 'ro'),
  );
  const recommended = choices.find(
    (creator) =>
      creator.aiLicensingAvailable && (creator.matchScore != null || creator.matchReasons.length),
  );
  const categories = [...new Set(choices.flatMap((creator) => creator.categories))]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, 'ro'));
  const term = searchKey(search.trim());
  const filtered = choices.filter(
    (creator) =>
      (!category || creator.categories.includes(category)) &&
      (!term ||
        searchKey([creator.name, creator.handle, ...creator.categories].join(' ')).includes(term)),
  );
  const selected = filtered.find((creator) => creator.id === creatorId);
  const ordered = selected
    ? [selected, ...filtered.filter((creator) => creator !== selected)]
    : filtered;
  const shown = showAll ? ordered : ordered.slice(0, 6);

  useLayoutEffect(() => {
    const previous = before.current;
    before.current = null;
    if (!previous) return;
    const transition = Flip.from(previous, { duration: 0.34, ease: 'power2.out', scale: true });
    return () => {
      transition.progress(1).kill();
    };
  }, [creatorId]);

  return (
    <ResourceView status={status} error={error} reload={reload}>
      <div className="studio-filter">
        <label className="studio-field">
          <span>Caută creatori</span>
          <span className="studio-search">
            <Search size={16} aria-hidden />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Nume, profil sau categorie"
            />
          </span>
        </label>
        <label className="studio-field">
          <span>Categorie</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">Toate categoriile</option>
            {categories.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
      {!shown.length && (
        <p className="studio-empty" role="status">
          {choices.length
            ? 'Nu am găsit creatori cu aceste filtre.'
            : 'Nu există creatori disponibili momentan.'}
        </p>
      )}
      <div className="studio-creators" ref={grid}>
        {shown.map((creator, index) => {
          const connection = campaign?.creators.find(
            (item) => item.id === creator.id && item.role === 'Licență AI',
          );
          const knownFee = connection?.fee || creator.startingRate;
          const rate = knownFee > 0 ? knownFee : creator.aiLicensingRate;
          const consent =
            CONSENT_LABEL[connection?.consentStatus || ''] ||
            (creator.aiLicensingAvailable
              ? 'Disponibil pentru reclame'
              : 'Indisponibil pentru reclame');
          return (
            <button
              type="button"
              key={creator.id}
              data-creator={creator.id}
              className="studio-creator"
              style={{ '--reveal': Math.min(index, 5) } as CSSProperties}
              disabled={!creator.aiLicensingAvailable}
              aria-pressed={creatorId === creator.id}
              onClick={() => {
                if (creatorId === creator.id) return;
                if (grid.current && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
                  before.current = Flip.getState(grid.current.querySelectorAll('[data-creator]'));
                }
                select(creator.id);
              }}
            >
              <Avatar
                name={creator.name}
                src={creator.avatar || undefined}
                size={48}
                className="studio-portrait"
              />
              <span className="studio-creator-text">
                {recommended?.id === creator.id && (
                  <span className="studio-match">
                    <Sparkles size={12} aria-hidden /> Recomandat
                  </span>
                )}
                <strong>{creator.name}</strong>
                <small>{[creator.handle, ...creator.categories].filter(Boolean).join(' · ')}</small>
                <small>
                  {consent}
                  {rate != null ? ` · ${fmtMoney(rate)}` : ''}
                </small>
                {!creator.aiLicensingAvailable && connection?.consentStatus && (
                  <small>Indisponibil pentru producție</small>
                )}
                {creator.matchScore != null && (
                  <span className="studio-match">Potrivire {creator.matchScore}%</span>
                )}
                {creator.id === creatorId && creator.matchReasons.length > 0 && (
                  <small>{creator.matchReasons.join(' · ')}</small>
                )}
              </span>
              <span className="studio-choice-mark" aria-hidden>
                <Check size={14} />
              </span>
            </button>
          );
        })}
      </div>
      {filtered.length > 6 && (
        <Button tone="dark" variant="ghost" size="sm" onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Arată mai puțini' : `Vezi toți cei ${filtered.length} creatori`}
        </Button>
      )}
    </ResourceView>
  );
}

export function DirectionChoices({
  draft,
  update,
}: {
  draft: StudioDraft;
  update: (change: Partial<StudioDraft>) => void;
}) {
  return (
    <>
      <div className="studio-styles" role="group" aria-label="Stilul reclamei">
        {STYLES.map((style) => (
          <button
            type="button"
            key={style.value}
            aria-pressed={style.value === draft.style}
            style={{ '--style-photo': `url(/landing/${style.image}.webp)` } as CSSProperties}
            onClick={() => update({ style: style.value })}
          >
            <span>{style.label}</span>
            <span className="studio-choice-mark" aria-hidden>
              <Check size={14} />
            </span>
          </button>
        ))}
      </div>
      <div className="studio-directions">
        <ChoicePills
          label="Atmosferă"
          value={draft.tone}
          options={TONES}
          onChange={(tone) => update({ tone })}
        />
        <ChoicePills
          label="Unde apare"
          value={draft.platform}
          options={PLATFORMS}
          onChange={(platform) => update({ platform: platform as Platform })}
        />
        <ChoicePills
          label="Format"
          value={draft.format}
          options={FORMATS}
          onChange={(format) => update({ format })}
        />
        <ChoicePills
          label="Durată"
          value={String(draft.duration)}
          options={DURATIONS}
          onChange={(duration) => update({ duration: Number(duration) })}
        />
        <ChoicePills
          label="Limbă"
          value={draft.language}
          options={LANGUAGES}
          onChange={(language) => update({ language })}
        />
      </div>
    </>
  );
}

export function StudioLook({
  product,
  draft,
  creator,
}: {
  product?: BrandProduct;
  draft: StudioDraft;
  creator?: BrandInfluencer;
}) {
  const look = STYLES.find((style) => style.value === draft.style);
  const styling = draft.step === 2;
  const choosingCreator = draft.step === 1;
  const productPhoto = product?.imageUrl;
  const photo = styling
    ? `/landing/${look?.image || 'director'}.webp`
    : choosingCreator && creator
      ? creator.avatar
      : product
        ? productPhoto
        : '/landing/ad.webp';
  return (
    <aside
      className={cn('studio-look', styling && 'studio-look-style')}
      aria-label={styling ? 'Previzualizare stil' : 'Selecția curentă'}
    >
      <div
        className="studio-look-image"
        key={photo || (choosingCreator ? creator?.id : product?.id) || 'blank'}
      >
        {photo ? (
          <img src={photo} alt="" />
        ) : choosingCreator && creator ? (
          <Avatar name={creator.name} size={104} />
        ) : (
          <ImageIcon size={64} strokeWidth={0.75} aria-hidden />
        )}
      </div>
      <div className="studio-look-caption">
        <small>
          {styling
            ? 'Direcție creativă'
            : choosingCreator && creator
              ? 'Creator selectat'
              : product
                ? product.category
                : 'AI Studio'}
        </small>
        <p>
          {styling
            ? look?.label || draft.style
            : choosingCreator && creator
              ? creator.name
              : product?.name || 'De la idee la reclamă'}
        </p>
        {styling && look && <span>{look.mood}</span>}
      </div>
    </aside>
  );
}
