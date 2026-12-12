import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Film, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useSession } from '@/core/sessionContext';
import { useResource } from '@/shared/hooks/useResource';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button, Card, Notice, ResourceView, SelectField } from '@/shared/components';
import { brandApi } from '../api/client';
import { PromptEditor } from '../ai-studio/PromptEditor';
import { studioApi, videoFileUrl, type AdvertisementScript } from '../ai-studio/api';
import { AdWizard } from '../ai-studio/AdWizard';
import { campaignDraftKey, loadDraft, newDraft, useStudioDraft } from '../ai-studio/guided-draft';
import type { BrandCampaign, BrandProduct } from '../api/types';

export default function AiStudio() {
  useDocumentTitle('Creează un videoclip');
  const [params] = useSearchParams();
  const { session } = useSession();
  const accountId = session.userId || session.email || 'brand';
  const campaignId = params.get('campaign') || '';
  const productId = params.get('product') || '';
  const creatorId = params.get('creator') || '';
  const professional = params.get('mode') === 'pro';
  const entry = campaignId
    ? `campaign:${campaignId}`
    : productId || creatorId
      ? `entry:${productId}:${creatorId}`
      : 'current';
  const storageKey = campaignId
    ? campaignDraftKey(accountId, campaignId)
    : `ai-studio:v2:${accountId}:${entry}`;
  return (
    <StudioEntry
      key={`${storageKey}:${professional}`}
      {...{ accountId, campaignId, productId, creatorId, professional, storageKey }}
    />
  );
}

function StudioEntry({
  accountId,
  campaignId,
  productId,
  creatorId,
  professional,
  storageKey,
}: {
  accountId: string;
  campaignId: string;
  productId: string;
  creatorId: string;
  professional: boolean;
  storageKey: string;
}) {
  const products = useResource<BrandProduct[]>(brandApi.getProducts, []);
  const campaigns = useResource<BrandCampaign[]>(brandApi.getCampaigns, []);
  const [saved] = useState(() => loadDraft(storageKey));
  const [pro, setPro] = useState(professional);
  const campaign = campaigns.data.find((item) => item.id === campaignId);
  const product = products.data.find((item) => item.id === (campaign?.productId || productId));
  const initial = saved || newDraft(product, campaign, creatorId);

  const onProduct = useCallback(
    (value: BrandProduct) => {
      products.setData((items) => [value, ...items.filter((item) => item.id !== value.id)]);
    },
    [products.setData],
  );

  const onCampaign = useCallback(
    (value: BrandCampaign) => {
      campaigns.setData((items) =>
        items.some((item) => item.id === value.id)
          ? items.map((item) => (item.id === value.id ? value : item))
          : [value, ...items],
      );
    },
    [campaigns.setData],
  );

  return (
    <div className="studio-page">
      <header className="studio-header">
        <h1>Creează un videoclip</h1>
        <div className="studio-mode" role="group" aria-label="Mod de lucru">
          <button type="button" aria-pressed={!pro} onClick={() => setPro(false)}>
            <Sparkles size={15} aria-hidden /> Ghidat
          </button>
          <button type="button" aria-pressed={pro} onClick={() => setPro(true)}>
            <SlidersHorizontal size={15} aria-hidden /> Control profesional
          </button>
        </div>
      </header>
      <ResourceView {...products}>
        {!saved && campaignId && campaigns.status !== 'success' ? (
          <ResourceView {...campaigns}>{null}</ResourceView>
        ) : (
          <StudioWorkspace
            accountId={accountId}
            storageKey={storageKey}
            initial={initial}
            deepLinkedCreator={creatorId}
            products={products.data}
            campaigns={campaigns}
            onProduct={onProduct}
            onCampaign={onCampaign}
            pro={pro}
            onGuided={() => setPro(false)}
            initiallyOpen={professional && !!campaignId}
          />
        )}
      </ResourceView>
    </div>
  );
}

function StudioWorkspace({
  accountId,
  storageKey,
  initial,
  deepLinkedCreator,
  products,
  campaigns,
  onProduct,
  onCampaign,
  pro,
  onGuided,
  initiallyOpen,
}: {
  accountId: string;
  storageKey: string;
  initial: ReturnType<typeof newDraft>;
  deepLinkedCreator: string;
  products: BrandProduct[];
  campaigns: ReturnType<typeof useResource<BrandCampaign[]>>;
  onProduct: (product: BrandProduct) => void;
  onCampaign: (campaign: BrandCampaign) => void;
  pro: boolean;
  onGuided: () => void;
  initiallyOpen: boolean;
}) {
  const state = useStudioDraft(accountId, storageKey, initial);
  const { draft, update } = state;
  const [proSource, setProSource] = useState<{ id: string; guidedId: string }>();
  const draftCache = useRef(new Map<string, AdvertisementScript>());
  const [open, setOpen] = useState(initiallyOpen);
  const videos = useResource(studioApi.videos, []);
  const pending = videos.data.some(({ status }) =>
    ['PENDING', 'PREPARING', 'RENDERING'].includes(status),
  );
  const setVideos = videos.setData;
  const activeProductId = proSource?.guidedId === draft.productId ? proSource.id : draft.productId;
  const proProduct = products.find((item) => item.id === activeProductId) || products[0];
  const sharedProduct = proProduct?.id === draft.productId;

  useEffect(() => {
    if (!pending) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const items = await studioApi.videos();
        if (active) setVideos(items);
      } finally {
        if (active) timer = setTimeout(() => void refresh().catch(() => undefined), 8000);
      }
    }
    timer = setTimeout(() => void refresh().catch(() => undefined), 8000);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [pending, setVideos]);

  return (
    <>
      <div hidden={pro}>
        <AdWizard
          accountId={accountId}
          state={state}
          visible={!pro}
          deepLinkedCreator={deepLinkedCreator}
          products={products}
          campaigns={campaigns.data}
          campaignsStatus={campaigns.status}
          campaignsError={campaigns.error}
          reloadCampaigns={campaigns.reload}
          onProduct={onProduct}
          onCampaign={onCampaign}
          onVideo={videos.reload}
        />
      </div>
      {pro && proProduct && (
        <Card className="studio-pro-panel space-y-5">
          <SelectField
            label="Produs"
            value={proProduct?.id || ''}
            options={products.map((item) => ({ value: item.id, label: item.name }))}
            onChange={(event) => {
              const product = products.find((item) => item.id === event.target.value);
              setProSource({ id: event.target.value, guidedId: draft.productId });
              if (!draft.productId && product) update(() => newDraft(product));
            }}
          />
          <Notice tone="info">
            Poți genera scenarii înainte ca un creator să accepte invitația. Producția video
            necesită licența pentru imagine și voce și aprobarea versiunii curente a scenariului.
          </Notice>
          <Button icon={<SlidersHorizontal size={18} aria-hidden />} onClick={() => setOpen(true)}>
            Vezi și editează prompturile
          </Button>
        </Card>
      )}
      {pro && !proProduct && (
        <Card className="space-y-4">
          <p>Adaugă un produs pentru a începe.</p>
          <Button onClick={onGuided}>Adaugă primul produs</Button>
        </Card>
      )}
      <details className="studio-library">
        <summary>
          <Film size={18} aria-hidden /> Reclame video
        </summary>
        <ResourceView {...videos}>
          {videos.data.length === 0 ? (
            <p>Reclamele generate apar aici.</p>
          ) : (
            <div className="studio-library-items">
              {videos.data.map((video) => (
                <article key={video.id}>
                  <h3>{video.campaign}</h3>
                  <p>{video.creator}</p>
                  {video.status === 'READY' ? (
                    <video
                      src={videoFileUrl(video.id)} controlsList={video.reviewStatus === "approved" ? undefined : "nodownload"}
                      controls
                      playsInline
                      preload="none"
                      aria-label={`Reclamă pentru ${video.campaign}`}
                    />
                  ) : video.status === 'FAILED' ? (
                    <p className="studio-error">
                      {video.errorMessage || 'Generarea video a eșuat.'}
                    </p>
                  ) : (
                    <p>Reclama se generează.</p>
                  )}
                </article>
              ))}
            </div>
          )}
        </ResourceView>
      </details>
      {pro && open && proProduct && (
        <PromptEditor
          key={proProduct.id}
          product={proProduct}
          initialCampaignId={sharedProduct ? draft.campaignId : undefined}
          initialScriptId={sharedProduct ? draft.scriptId : undefined}
          draftCache={draftCache.current}
          onClose={() => {
            setOpen(false);
            videos.reload();
          }}
        />
      )}
    </>
  );
}
