import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardCheck, Eye, FileSignature, Inbox, MessageSquare, Share2, Wallet } from 'lucide-react';
import { fmtMoney, fmtNum } from '@/config/app';
import { useDemoStore } from '@/core/demoStore';
import { useResource } from '@/shared/hooks/useResource';
import { Card, LinkButton, CardHeader, ColumnChart, EmptyState, PageHeader, ResourceView, Stat } from '@/shared/components';
import { creatorApi } from '../api/client';
import type { DashboardSummary } from '../api/types';

const taskIcon = { approval: ClipboardCheck, request: Inbox, message: MessageSquare, account: Share2 };

export default function Dashboard() {
  const store = useDemoStore();
  const r = useResource<DashboardSummary | null>(creatorApi.getDashboard, null);
  const d = r.data;
  const firstName = store.creatorProfile.displayName.split(' ')[0] || 'Ana';
  return (
    <>
      <PageHeader
        title={`Bună, ${firstName}`}
        description="Iată ce se întâmplă cu profilul și licențele tale."
        actions={
          <>
            <LinkButton to="/creator/profile" tone="dark" variant="secondary">Editează profilul</LinkButton>
            <LinkButton to={'/demo/profile' + (store.creatorProfile.publicUrl || '/@ana.demo')} tone="dark">Pagina publică</LinkButton>
          </>
        }
      />
      <ResourceView {...r}>
        {!d ? (
          <EmptyState title="Încă nu ai activitate" description="Finalizează configurarea profilului și conectează un cont social ca brandurile să te poată găsi." action={<LinkButton to="/creator/onboarding">Începe configurarea <ArrowRight size={18} aria-hidden /></LinkButton>} />
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Stat label="Sold disponibil" value={fmtMoney(d.available)} hint={`${fmtMoney(d.pending)} în așteptare`} icon={<Wallet size={20} />} />
              <Stat label="Venituri luna aceasta" value={fmtMoney(d.monthEarnings)} delta={d.monthDelta} />
              <Stat label="Vizualizări profil" value={fmtNum(d.profileViews)} delta={d.viewsDelta} icon={<Eye size={20} />} />
              <Stat label="Licențe active" value={d.activeLicenses} hint={`${d.pendingApprovals} reclame de aprobat`} icon={<FileSignature size={20} />} />
            </div>
            <div className="grid gap-6 xl:grid-cols-3">
              <Card className="xl:col-span-2">
                <CardHeader title="Venituri pe ultimele 6 luni" description="Colaborări clasice vs. licențiere imagine și voce (după comision)." />
                <ColumnChart data={d.earningsByMonth.map((m) => ({ label: m.label, values: [m.classic, m.licensing] }))} series={['Colaborări clasice', 'Licențiere AI']} format={(v) => (v >= 1000 ? `${v / 1000}k` : String(v))} />
              </Card>
              <Card>
                <CardHeader title="De făcut" description="Acțiuni care așteaptă după tine." />
                {d.tasks.length === 0 ? <p className="text-muted-light">Nimic urgent. Bravo!</p> : (
                  <ul className="divide-y divide-border-light">
                    {d.tasks.map((t) => { const I = taskIcon[t.kind]; return (
                      <li key={t.id}>
                        <Link to={t.to} className="group flex min-h-14 items-center gap-3 rounded-control py-2 hover:bg-surface-secondary">
                          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-control bg-primary-light" aria-hidden><I size={18} /></span>
                          <span className="flex-1 font-medium">{t.title}</span>
                          <ArrowRight size={18} className="text-muted-light transition-ui group-hover:translate-x-0.5" aria-hidden />
                        </Link>
                      </li>
                    ); })}
                  </ul>
                )}
              </Card>
            </div>
          </div>
        )}
      </ResourceView>
    </>
  );
}
