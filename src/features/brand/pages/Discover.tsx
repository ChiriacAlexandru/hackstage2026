import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useResource } from '@/shared/hooks/useResource';
import { Button, Card, Checkbox, EmptyState, LinkButton, PageHeader, ResourceView, SelectField, TextField } from '@/shared/components';
import { brandApi } from '../api/client';
import type { BrandInfluencer, Platform } from '../api/types';
import { InfluencerCard, platformLabel } from './_shared';

const categories = ['Toate', 'Beauty', 'Lifestyle', 'Modă', 'Fitness', 'Parenting', 'Travel', 'Tech'];

export default function Discover() {
  const r = useResource<BrandInfluencer[]>(brandApi.getInfluencers, []);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Toate');
  const [platform, setPlatform] = useState<'all' | Platform>('all');
  const [onlyAi, setOnlyAi] = useState(false);
  const [maxRate, setMaxRate] = useState('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return r.data.filter((c) => {
      if (q && !`${c.name} ${c.handle} ${c.bio} ${c.categories.join(' ')}`.toLowerCase().includes(q)) return false;
      if (category !== 'Toate' && !c.categories.includes(category)) return false;
      if (platform !== 'all' && !c.platforms.includes(platform)) return false;
      if (onlyAi && !c.aiLicensingAvailable) return false;
      if (maxRate !== 'all' && c.startingRate > Number(maxRate)) return false;
      return true;
    });
  }, [r.data, query, category, platform, onlyAi, maxRate]);

  const toggleFav = async (id: string) => {
    const res = await brandApi.toggleFavorite(id);
    r.setData((list) => list.map((c) => (c.id === id ? { ...c, favorite: res.favorite } : c)));
    toast.success(res.favorite ? 'Creator adăugat la salvați.' : 'Creator eliminat din salvați.');
  };

  const reset = () => { setQuery(''); setCategory('Toate'); setPlatform('all'); setOnlyAi(false); setMaxRate('all'); };

  return (
    <>
      <PageHeader
        title="Descoperire influenceri"
        description="Filtrează creatorii verificați după categorie, platformă, tarif și disponibilitate pentru licențiere AI."
        actions={<LinkButton to="/brand/matching" tone="dark" icon={<Sparkles size={18} aria-hidden />}>Vezi recomandări AI</LinkButton>}
      />

      <Card className="mb-6">
        <div className="mb-4 flex items-center gap-2 text-body font-semibold">
          <SlidersHorizontal size={18} aria-hidden /> Filtre rapide
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <TextField
            label="Caută creator sau nișă"
            placeholder="ex. skincare, @ana, beauty…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <SelectField
            label="Categorie"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={categories.map((c) => ({ value: c, label: c }))}
          />
          <SelectField
            label="Platformă"
            value={platform}
            onChange={(e) => setPlatform(e.target.value as 'all' | Platform)}
            options={[{ value: 'all', label: 'Toate platformele' }, ...(['instagram', 'tiktok', 'youtube', 'facebook'] as Platform[]).map((p) => ({ value: p, label: platformLabel[p] }))]}
          />
          <SelectField
            label="Buget maxim / tarif pornire"
            value={maxRate}
            onChange={(e) => setMaxRate(e.target.value)}
            options={[
              { value: 'all', label: 'Orice tarif' },
              { value: '1800', label: 'Până la 1.800 RON' },
              { value: '2200', label: 'Până la 2.200 RON' },
              { value: '3000', label: 'Până la 3.000 RON' },
            ]}
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-light pt-4">
          <Checkbox label="Doar creatori cu licențiere imagine/voce AI disponibilă" checked={onlyAi} onChange={(e) => setOnlyAi(e.target.checked)} />
          <div className="flex items-center gap-3">
            <span className="text-caption text-muted-light">{filtered.length} rezultate</span>
            <Button variant="ghost" size="sm" onClick={reset}>Resetează filtrele</Button>
          </div>
        </div>
      </Card>

      <ResourceView {...r}>
        {filtered.length === 0 ? (
          <EmptyState
            title="Niciun creator nu corespunde filtrelor"
            description="Încearcă să lărgești intervalul de tarif sau să resetezi filtrele active."
            action={<Button icon={<Search size={18} aria-hidden />} onClick={reset}>Resetează filtrele</Button>}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((c) => (
              <InfluencerCard key={c.id} creator={c} onToggleFavorite={toggleFav} />
            ))}
          </div>
        )}
      </ResourceView>
    </>
  );
}
