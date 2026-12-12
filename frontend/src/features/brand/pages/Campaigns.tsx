import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PlusCircle } from 'lucide-react';
import { fmtDate, fmtMoney } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Badge, Card, EmptyState, LinkButton, PageHeader, ResourceView, Tabs } from '@/shared/components';
import { brandApi } from '../api/client';
import type { CampaignRecord, CampaignStatus } from '../api/types';

const statusMeta: Record<CampaignStatus, { label: string; tone: 'success' | 'warning' | 'neutral' | 'ai' }> = {
  active: { label: 'Activă', tone: 'success' },
  draft: { label: 'Draft', tone: 'neutral' },
  paused: { label: 'În pauză', tone: 'warning' },
  completed: { label: 'Finalizată', tone: 'ai' },
};

const typeLabel = { ai_ads: 'Reclame AI', classic: 'Colaborări clasice', hybrid: 'Hibrid (AI + Clasic)' };

export default function Campaigns() {
  const r = useResource<CampaignRecord[]>(brandApi.getCampaigns, [], { liveOnly: true });
  const [tab, setTab] = useState<'all' | CampaignStatus>('all');

  const items = tab === 'all' ? r.data : r.data.filter((c) => c.status === tab);

  return (
    <>
      <PageHeader demo={false}
        title="Campanii publicitare"
        description="Urmărește starea, bugetul și perioada campaniilor tale."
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
            description="Creează o campanie nouă."
            action={<LinkButton to="/brand/campaigns/new">Creează campanie</LinkButton>}
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {items.map((c) => {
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

                  <dl className="grid gap-2 rounded-control bg-surface-secondary p-3 sm:grid-cols-2">
                    <div><dt className="text-caption text-muted-light">Perioadă</dt><dd className="font-semibold">{fmtDate(c.startDate)} – {fmtDate(c.endDate)}</dd></div>
                    <div><dt className="text-caption text-muted-light">Buget planificat</dt><dd className="font-semibold">{fmtMoney(c.budget)}</dd></div>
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
