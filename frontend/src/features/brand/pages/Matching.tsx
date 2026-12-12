import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RefreshCw, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { AI_MATCHING_COST_CREDITS } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Button, Card, CardHeader, EmptyState, Notice, PageHeader, ResourceView, SelectField, TextArea } from '@/shared/components';
import { brandApi } from '../api/client';
import type { BrandInfluencer, BrandProduct } from '../api/types';
import { InfluencerCard } from './_shared';

export default function Matching() {
  const [params] = useSearchParams();
  const infRes = useResource<BrandInfluencer[]>(brandApi.getInfluencers, []);
  const prodRes = useResource<BrandProduct[]>(brandApi.getProducts, []);
  const [productId, setProductId] = useState(params.get('product') || 'prod-1');
  const [brief, setBrief] = useState('Căutăm creatori autentici cu audiență 24–38 ani în România, ton educativ, fără promisiuni exagerate, pentru rutine zilnice de skincare.');
  const [running, setRunning] = useState(false);

  const ranked = useMemo(() => {
    return [...infRes.data].sort((a, b) => (b.matchScore ?? -1) - (a.matchScore ?? -1));
  }, [infRes.data]);

  const rerun = async () => {
    setRunning(true);
    try {
      await brandApi.rerunMatching(productId, brief);
      toast.success(`Recomandările AI au fost actualizate (${AI_MATCHING_COST_CREDITS} credite).`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Nu am putut recalcula potrivirea.');
    } finally {
      setRunning(false);
    }
  };

  const toggleFav = async (id: string) => {
    const res = await brandApi.toggleFavorite(id);
    infRes.setData((list) => list.map((c) => (c.id === id ? { ...c, favorite: res.favorite } : c)));
    toast.success(res.favorite ? 'Creator salvat.' : 'Creator eliminat din salvați.');
  };

  return (
    <>
      <PageHeader
        title="Recomandări AI (Matching)"
        description="Analizăm potrivirea dintre produsul tău, tonul conținutului și demografia audienței fiecărui creator."
      />

      <Card className="mb-6">
        <CardHeader
          title="Parametri AI Matching"
          description="Alege produsul și ajustează brief-ul pentru a recalcula explicațiile de compatibilitate."
        />
        <div className="grid gap-4 lg:grid-cols-3">
          <SelectField
            label="Produs analizat"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            options={prodRes.data.map((p) => ({ value: p.id, label: p.name }))}
          />
          <TextArea
            className="lg:col-span-2"
            label="Brief campanie / criterii dorite"
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <Notice tone="info" className="flex-1">
            Scorul AI apare doar pentru creatorii cu date suficiente și explică potrivirea de audiență și ton — nu garantează vânzări.
          </Notice>
          <Button onClick={rerun} loading={running} icon={<RefreshCw size={18} aria-hidden />}>
            Recalculează ({AI_MATCHING_COST_CREDITS} credite)
          </Button>
        </div>
      </Card>

      <ResourceView {...infRes}>
        {ranked.length === 0 ? (
          <EmptyState
            title="Nu există recomandări încă"
            description="Adaugă cel puțin un produs și un brief pentru a genera recomandări."
          />
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-caption text-muted-dark">
              <Sparkles size={16} className="text-primary" aria-hidden />
              Afișăm {ranked.filter((x) => x.matchScore !== undefined).length} creatori cu date suficiente și {ranked.filter((x) => x.matchScore === undefined).length} în curs de analiză.
            </div>
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {ranked.map((c) => (
                <InfluencerCard key={c.id} creator={c} onToggleFavorite={toggleFav} showMatchDetails />
              ))}
            </div>
          </div>
        )}
      </ResourceView>
    </>
  );
}
