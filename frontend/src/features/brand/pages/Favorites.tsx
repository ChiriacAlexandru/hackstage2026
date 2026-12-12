import { Compass } from 'lucide-react';
import { toast } from 'sonner';
import { useResource } from '@/shared/hooks/useResource';
import { EmptyState, LinkButton, PageHeader, ResourceView } from '@/shared/components';
import { brandApi } from '../api/client';
import type { BrandInfluencer } from '../api/types';
import { InfluencerCard } from './_shared';

export default function Favorites() {
  const r = useResource<BrandInfluencer[]>(brandApi.getInfluencers, []);
  const saved = r.data.filter((c) => c.favorite);

  const toggleFav = async (id: string) => {
    const res = await brandApi.toggleFavorite(id);
    r.setData((list) => list.map((c) => (c.id === id ? { ...c, favorite: res.favorite } : c)));
    toast.info('Creator eliminat din lista de salvați.');
  };

  return (
    <>
      <PageHeader
        title="Influenceri salvați"
        description="Lista ta scurtă de creatori pentru campaniile următoare."
        actions={<LinkButton to="/brand/discover" tone="dark" variant="secondary" icon={<Compass size={18} aria-hidden />}>Explorează mai mulți</LinkButton>}
      />
      <ResourceView {...r}>
        {saved.length === 0 ? (
          <EmptyState
            title="Nu ai influenceri salvați"
            description="Apasă pe inimioara de pe orice card de creator în Descoperire sau Recomandări AI pentru a-l păstra aici."
            action={<LinkButton to="/brand/discover">Descoperă influenceri</LinkButton>}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {saved.map((c) => (
              <InfluencerCard key={c.id} creator={c} onToggleFavorite={toggleFav} showMatchDetails />
            ))}
          </div>
        )}
      </ResourceView>
    </>
  );
}
