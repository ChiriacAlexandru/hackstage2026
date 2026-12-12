import { Link } from 'react-router-dom';
import { ArrowRight, Clapperboard, Coins, FileSignature, Megaphone, MessageSquare, PlusCircle, Sparkles } from 'lucide-react';
import { fmtMoney } from '@/config/app';
import { useDemoStore } from '@/core/demoStore';
import { useResource } from '@/shared/hooks/useResource';
import { Badge, Card, CardHeader, ColumnChart, EmptyState, LinkButton, PageHeader, ResourceView, Stat } from '@/shared/components';
import { brandApi } from '../api/client';
import type { BrandDashboardSummary } from '../api/types';

const taskIcon = { approval: Clapperboard, campaign: Megaphone, message: MessageSquare, license: FileSignature };

export default function Dashboard() {
  const store = useDemoStore();
  const r = useResource<BrandDashboardSummary | null>(brandApi.getDashboard, null);
  const d = r.data;
  const firstName = store.company.contactName.split(' ')[0] || 'Andrei';

  return (
    <>
      <PageHeader
        title={`Bună, ${firstName}`}
        description={`Rezumatul campaniilor, licențelor AI și creditelor pentru ${store.company.name}.`}
        actions={
          <>
            <LinkButton to="/brand/matching" tone="dark" variant="secondary" icon={<Sparkles size={18} aria-hidden />}>Recomandări AI</LinkButton>
            <LinkButton to="/brand/campaigns/new" tone="dark" icon={<PlusCircle size={18} aria-hidden />}>Campanie nouă</LinkButton>
          </>
        }
      />
      <ResourceView {...r}>
        {!d ? (
          <EmptyState
            title="Încă nu ai campanii active"
            description="Configurează profilul brandului și creează prima campanie pentru a descoperi creatori potriviți."
            action={<LinkButton to="/brand/onboarding">Începe configurarea <ArrowRight size={18} aria-hidden /></LinkButton>}
          />
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Stat label="Sold credite" value={`${d.creditsBalance} cr.`} hint="Pentru mesaje și AI Studio" icon={<Coins size={20} />} />
              <Stat label="Investiție luna aceasta" value={fmtMoney(d.totalSpentMonth)} delta={d.monthDelta} />
              <Stat label="Campanii active" value={d.activeCampaigns} hint={`${d.activeCollaborations} colaborări clasice`} icon={<Megaphone size={20} />} />
              <Stat label="Licențe AI active" value={d.activeLicenses} hint={`${d.pendingApprovals} reclame în aprobare`} icon={<FileSignature size={20} />} />
            </div>

            <div className="grid gap-6 xl:grid-cols-3">
              <Card className="xl:col-span-2">
                <CardHeader title="Buget investit pe ultimele 6 luni" description="Colaborări clasice vs. licențiere și reclame AI (RON)." />
                <ColumnChart
                  data={d.spendByMonth.map((m) => ({ label: m.label, values: [m.campaigns, m.licensing] }))}
                  series={['Campanii clasice', 'Licențiere AI']}
                  format={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v))}
                />
              </Card>

              <Card>
                <CardHeader title="Acțiuni prioritare" description="Ce necesită atenția echipei." />
                {d.tasks.length === 0 ? (
                  <p className="text-muted-light">Totul este la zi.</p>
                ) : (
                  <ul className="divide-y divide-border-light">
                    {d.tasks.map((t) => {
                      const I = taskIcon[t.kind];
                      return (
                        <li key={t.id}>
                          <Link to={t.to} className="group flex min-h-14 items-center gap-3 rounded-control py-2 hover:bg-surface-secondary">
                            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-control bg-primary-light" aria-hidden>
                              <I size={18} />
                            </span>
                            <span className="flex-1 font-medium">{t.title}</span>
                            <ArrowRight size={18} className="text-muted-light transition-ui group-hover:translate-x-0.5" aria-hidden />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Card>
            </div>

            <Card>
              <CardHeader
                title="Campanii active"
                description="Progresul bugetului și creatorii implicați."
                action={<LinkButton to="/brand/campaigns" variant="secondary" size="sm">Vezi toate</LinkButton>}
              />
              <div className="grid gap-4 md:grid-cols-3">
                {d.topCampaigns.map((c) => {
                  const pct = Math.min(100, Math.round((c.spent / c.budget) * 100));
                  return (
                    <Link key={c.id} to={`/brand/campaigns/${c.id}`} className="block rounded-control border border-border-light p-4 transition-ui hover:bg-surface-secondary">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold">{c.name}</p>
                        <Badge status="success" icon={false}>Activă</Badge>
                      </div>
                      <p className="mt-2 text-caption text-muted-light">{c.creatorsCount} creatori · {fmtMoney(c.spent)} / {fmtMoney(c.budget)}</p>
                      <div className="mt-3 h-2 rounded-pill bg-surface-secondary" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Buget utilizat ${pct}%`}>
                        <div className="h-full rounded-pill bg-primary" style={{ width: `${pct}%` }} />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </Card>
          </div>
        )}
      </ResourceView>
    </>
  );
}
