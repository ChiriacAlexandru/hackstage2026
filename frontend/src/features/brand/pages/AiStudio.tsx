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
import type { BrandProduct, BrandCampaign } from '../api/types';
export default function AiStudio() {
  const [params] = useSearchParams();
  const products = useResource<BrandProduct[]>(brandApi.getProducts, []);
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
        description="Transformă brief-ul campaniei în scenarii și prompturi de producție, folosind OpenAI."
      />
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
      {open && product && (
        <PromptEditor
          product={product}
          initialCampaignId={campaign?.id}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
