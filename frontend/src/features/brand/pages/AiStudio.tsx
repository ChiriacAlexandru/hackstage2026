import { useState } from 'react';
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
import { AdWizard } from '../ai-studio/AdWizard';
import type { BrandInfluencer } from '../api/types';
import type { BrandProduct, BrandCampaign } from '../api/types';
export default function AiStudio() {
  const [params] = useSearchParams();
  const products = useResource<BrandProduct[]>(brandApi.getProducts, []);
  const creators = useResource<BrandInfluencer[]>(brandApi.getInfluencers, []);
  const [pro, setPro] = useState(() => !!params.get('campaign') || localStorage.getItem('adstudio-mode') === 'pro');
  const setMode = (v: boolean) => { setPro(v); try { localStorage.setItem('adstudio-mode', v ? 'pro' : 'guided'); } catch { /* storage unavailable */ } };
  const campaigns = useResource<BrandCampaign[]>(brandApi.getCampaigns, []);
  const [productId, setProductId] = useState(params.get('product') || '');
  const [open, setOpen] = useState(!!params.get('campaign'));
  const campaign = campaigns.data.find((c) => c.id === params.get('campaign'));
  const product =
    products.data.find((p) => p.id === (productId || campaign?.productId)) || products.data[0];
  return (
    <>
      <PageHeader
        title="AI Studio"
        description={pro ? 'Transformă brief-ul campaniei în scenarii și prompturi de producție, folosind OpenAI.' : 'Alegi produsul, creatorul și ideea. Restul îl facem noi.'}
        actions={
          <div className="dash-mode" role="group" aria-label="Mod de lucru">
            <button type="button" aria-pressed={!pro} onClick={() => setMode(false)}>Ghidat</button>
            <button type="button" aria-pressed={pro} onClick={() => setMode(true)}>Control profesional</button>
          </div>
        }
      />
      {!pro ? (
        <ResourceView {...products}>
          {!products.data.length ? (
            <EmptyState title="Adaugă primul produs" description="Reclama pornește de la un produs real." action={<LinkButton to="/brand/products">Produsele companiei</LinkButton>} />
          ) : (
            <AdWizard products={products.data} creators={creators.data} onSwitchPro={(campaignId, productId) => { if (productId) setProductId(productId); setOpen(!!campaignId); setMode(true); }} />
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
              Generarea scenariilor este disponibilă înaintea acceptării invitației. Producția video
              necesită acceptarea colaborării AI, acordul pentru imagine și voce și aprobarea
              versiunii curente de către creator.
            </Notice>
            <Button icon={<Sparkles size={18} />} onClick={() => setOpen(true)}>
              Vezi și editează prompturile
            </Button>
            <p className="text-caption text-muted-light">
              Generarea imaginilor, audio și video va fi integrată într-o etapă ulterioară.
            </p>
          </Card>
        )}
      </ResourceView>
      )}
      {pro && open && product && (
        <PromptEditor
          product={product}
          initialCampaignId={campaign?.id}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
