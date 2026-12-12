import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PlusCircle } from 'lucide-react';
import { fmtDate, fmtMoney, fmtNum } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Badge, Card, EmptyState, LinkButton, PageHeader, ResourceView, Tabs } from '@/shared/components';
import { brandApi } from '../api/client';
import type { BrandCampaign, CampaignStatus } from '../api/types';

const statusMeta: Record<CampaignStatus, { label: string; tone: 'success' | 'warning' | 'neutral' | 'ai' }> = {
  active: { label: 'Activă', tone: 'success' },
  draft: { label: 'Draft', tone: 'neutral' },
  paused: { label: 'În pauză', tone: 'warning' },
  completed: { label: 'Finalizată', tone: 'ai' },
};

const typeLabel = { ai_ads: 'Reclame AI', classic: 'Colaborări clasice', hybrid: 'Hibrid (AI + Clasic)' };

export default function Campaigns() {
  const r = useResource<BrandCampaign[]>(brandApi.getCampaigns, []);
  const [tab, setTab] = useState<'all' | CampaignStatus>('all');

  const items = tab === 'all' ? r.data : r.data.filter((c) => c.status === tab);

  return (
    <>
      <PageHeader
        title="Campanii publicitare"
        description="Urmărește statusul, bugetul, creatorii și rezultatele campaniilor tale."
        actions={<LinkButton to="/brand/campaigns/new" tone="dark" icon={<PlusCircle size={18} aria-hidden />}>Creare campanie</LinkButton>}
      />

      <div className="mb-6">
        <Tabs
          value={tab}
          onChange={(v) => setTab(v as 'all' | CampaignStatus)}
          label="Filtrează campanii"
          tabs={[
            { id: 'all', label: 'Toate', count: r.data.length },
            { id: 'active', label: 'Active', count: r.data.filter((c) => c.status === 'active').length },
            { id: 'draft', label: 'Draft', count: r.data.filter((c) => c.status === 'draft').length },
            { id: 'paused', label: 'În pauză', count: r.data.filter((c) => c.status === 'paused').length },
            { id: 'completed', label: 'Finalizate', count: r.data.filter((c) => c.status === 'completed').length },
          ]}
        />
      </div>

      <ResourceView {...r}>
        {items.length === 0 ? (
          <EmptyState
            title="Nicio campanie în această categorie"
            description="Creează o campanie nouă pentru a invita influenceri sau a genera reclame AI."
            action={<LinkButton to="/brand/campaigns/new">Creează campanie</LinkButton>}
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {items.map((c) => {
              const pct = c.budget > 0 ? Math.min(100, Math.round((c.spent / c.budget) * 100)) : 0;
              const st = statusMeta[c.status];
              return (
                <Card key={c.id} className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-caption font-semibold text-muted-light">{c.productName} · {typeLabel[c.type]}</p>
                      <h2 className="text-h3 font-semibold">{c.name}</h2>
                    </div>
                    <Badge status={st.tone} icon={false}>{st.label}</Badge>
                  </div>

                  <p className="line-clamp-2 text-body text-muted-light">{c.brief}</p>

                  <div>
                    <div className="flex justify-between text-caption">
                      <span className="font-semibold">Buget utilizat: {fmtMoney(c.spent)} / {fmtMoney(c.budget)}</span>
                      <span className="text-muted-light">{pct}%</span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-pill bg-surface-secondary" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progres buget">
                      <div className="h-full rounded-pill bg-primary" style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <dl className="grid grid-cols-3 gap-2 rounded-control bg-surface-secondary p-3 text-center">
                    <div><dt className="text-caption text-muted-light">Perioadă</dt><dd className="text-caption font-semibold">{fmtDate(c.startDate)}</dd></div>
                    <div><dt className="text-caption text-muted-light">Creatori</dt><dd className="font-bold">{c.creators.length}</dd></div>
                    <div><dt className="text-caption text-muted-light">Afișări</dt><dd className="font-bold">{fmtNum(c.metrics.impressions)}</dd></div>
                  </dl>

                  <div className="mt-auto flex items-center justify-between border-t border-border-light pt-3">
                    <span className="text-caption text-muted-light">Obiectiv: <strong>{c.objective}</strong></span>
                    <Link to={`/brand/campaigns/${c.id}`} className="inline-flex min-h-10 items-center gap-1.5 font-semibold underline underline-offset-4">
                      Detalii campanie <ArrowRight size={16} aria-hidden />
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </ResourceView>
    </>
  );
}
