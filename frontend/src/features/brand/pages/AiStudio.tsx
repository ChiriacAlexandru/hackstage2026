import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useResource } from '@/shared/hooks/useResource';
import {
  Button,
  Card,
  EmptyState,
  LinkButton,
  Notice,
  PageHeader,
  ResourceView,
  SelectField,
} from '@/shared/components';
import { brandApi } from '../api/client';
import { PromptEditor } from '../ai-studio/PromptEditor';
import { studioApi, videoFileUrl } from '../ai-studio/api';
import { AdWizard } from '../ai-studio/AdWizard';
import type { BrandProduct, BrandCampaign, BrandInfluencer } from '../api/types';
export default function AiStudio() {
  const [params] = useSearchParams();
  const products = useResource<BrandProduct[]>(brandApi.getProducts, []);
  const creators = useResource<BrandInfluencer[]>(brandApi.getInfluencers, []);
  const [pro, setPro] = useState(
    () => !!params.get('campaign') || localStorage.getItem('adstudio-mode') === 'pro',
  );
  const setMode = (v: boolean) => {
    setPro(v);
    try {
      localStorage.setItem('adstudio-mode', v ? 'pro' : 'guided');
    } catch {
      /* storage unavailable */
    }
  };
  const campaigns = useResource<BrandCampaign[]>(brandApi.getCampaigns, []);
  const videos = useResource(studioApi.videos, []);
  const [productId, setProductId] = useState(params.get('product') || '');
  const [open, setOpen] = useState(!!params.get('campaign'));
  const [guidedCampaignId, setGuidedCampaignId] = useState<string>();
  const pendingVideos = videos.data.some(({ status }) =>
    ['PENDING', 'PREPARING', 'RENDERING'].includes(status),
  );
  const setVideos = videos.setData;
  useEffect(() => {
    if (!pendingVideos || open) return;
    let active = true;
    const timer = setInterval(() => {
      void studioApi
        .videos()
        .then((items) => {
          if (active) setVideos(items);
        })
        .catch(() => undefined);
    }, 8000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [open, pendingVideos, setVideos]);
  const campaign = campaigns.data.find((c) => c.id === params.get('campaign'));
  const product =
    products.data.find((p) => p.id === (productId || campaign?.productId)) || products.data[0];
  return (
    <>
      <PageHeader
        title="AI Studio"
        description={
          pro
            ? 'Transformă brief-ul campaniei în scenarii și prompturi de producție, folosind OpenAI.'
            : 'Alegi produsul, creatorul și ideea. Restul îl facem noi.'
        }
        actions={
          <div className="dash-mode" role="group" aria-label="Mod de lucru">
            <button type="button" aria-pressed={!pro} onClick={() => setMode(false)}>
              Ghidat
            </button>
            <button type="button" aria-pressed={pro} onClick={() => setMode(true)}>
              Control profesional
            </button>
          </div>
        }
      />
      {!pro ? (
        <ResourceView {...products}>
          {!products.data.length ? (
            <EmptyState
              title="Adaugă primul produs"
              description="Reclama pornește de la un produs real."
              action={<LinkButton to="/brand/products">Produsele companiei</LinkButton>}
            />
          ) : (
            <AdWizard
              products={products.data}
              creators={creators.data}
              onSwitchPro={(campaignId, productId) => {
                if (productId) setProductId(productId);
                setGuidedCampaignId(campaignId);
                setOpen(!!campaignId);
                setMode(true);
              }}
            />
          )}
        </ResourceView>
      ) : (
        <ResourceView {...products}>
          {!products.data.length ? (
            <EmptyState
              title="Adaugă primul produs"
              description="Scenariile folosesc datele reale ale produsului și campaniei."
              action={<LinkButton to="/brand/products">Produsele companiei</LinkButton>}
            />
          ) : (
            <Card className="space-y-5">
              <SelectField
                label="Produs"
                value={product?.id || ''}
                options={products.data.map((p) => ({ value: p.id, label: p.name }))}
                onChange={(e) => setProductId(e.target.value)}
              />
              <Notice tone="info">
                Generarea scenariilor este disponibilă înaintea acceptării invitației. Producția
                video necesită acceptarea colaborării AI, acordul pentru imagine și voce și
                aprobarea versiunii curente de către creator.
              </Notice>
              <Button icon={<Sparkles size={18} />} onClick={() => setOpen(true)}>
                Vezi și editează prompturile
              </Button>
            </Card>
          )}
        </ResourceView>
      )}
      <section className="mt-6 space-y-4">
        <h2 className="text-heading">Reclame video</h2>
        <ResourceView {...videos}>
          {videos.data.length === 0 ? (
            <p className="text-muted-light">Reclamele generate apar aici.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {videos.data.map((video) => (
                <Card key={video.id} className="space-y-3">
                  <h3 className="font-semibold">{video.campaign}</h3>
                  <p className="text-caption text-muted-light">{video.creator}</p>
                  {video.status === 'READY' && (
                    <video
                      className="max-h-96 w-full rounded-control"
                      src={videoFileUrl(video.id)}
                      controls
                      playsInline
                      preload="none"
                      aria-label={`Reclamă pentru ${video.campaign}`}
                    />
                  )}
                  {video.status === 'FAILED' && (
                    <Notice tone="error">{video.errorMessage || 'Generarea video a eșuat.'}</Notice>
                  )}
                  {video.status !== 'READY' && video.status !== 'FAILED' && (
                    <p className="text-caption text-muted-light">Reclama se generează.</p>
                  )}
                </Card>
              ))}
            </div>
          )}
        </ResourceView>
      </section>
      {pro && open && product && (
        <PromptEditor
          product={product}
          initialCampaignId={guidedCampaignId ?? campaign?.id}
          onClose={() => {
            setOpen(false);
            videos.reload();
          }}
        />
      )}
    </>
  );
}
