import { BadgeCheck } from 'lucide-react';
import { fmtNum } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { BarList, Card, CardHeader, Donut, EmptyState, LineChart, LinkButton, PageHeader, ResourceView, Stat } from '@/shared/components';
import { creatorApi } from '../api/client';
import type { AudienceData } from '../api/types';

export default function Audience() {
  const r = useResource<AudienceData | null>(creatorApi.getAudience, null);
  const d = r.data;
  return (
    <>
      <PageHeader title="Analiza audienței" description="Date agregate din conturile conectate. Brandurile folosesc aceste informații pentru potrivire." />
      <ResourceView {...r}>
        {!d ? <EmptyState title="Date de audiență indisponibile" description="Conectează un cont de business/creator pentru a primi date demografice." action={<LinkButton to="/creator/social-accounts">Conturi social media</LinkButton>} /> : (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Stat label="Urmăritori totali" value={fmtNum(d.totalFollowers)} delta={4.3} />
              <Stat label="Audiență autentică (estimare AI)" value={`${d.authenticity}%`} icon={<BadgeCheck size={20} />} hint="Conturi active, non-bot" />
              <Stat label="Țara principală" value={d.countries[0].label} hint={`${d.countries[0].value}% din audiență`} />
            </div>
            <Card><CardHeader title="Creștere urmăritori (mii)" /><LineChart points={d.growth} labels={d.growthLabels} format={(v) => `${v}k`} ariaLabel={`Creștere urmăritori: ${d.growthLabels.map((l, i) => `${l} ${d.growth[i]} mii`).join(', ')}`} /></Card>
            <div className="grid gap-6 lg:grid-cols-2">
              <Card><CardHeader title="Grupe de vârstă" /><BarList data={d.ageGroups} label="Grupe de vârstă" /></Card>
              <Card><CardHeader title="Gen" /><Donut data={d.gender} label="Distribuție pe gen" /></Card>
              <Card><CardHeader title="Țări" /><BarList data={d.countries} label="Țări" /></Card>
              <Card><CardHeader title="Orașe (România)" /><BarList data={d.cities} label="Orașe" /></Card>
              <Card className="lg:col-span-2"><CardHeader title="Interese ale audienței" description="Procent din audiență interesată de fiecare temă (se pot suprapune)." /><BarList data={d.interests} label="Interese" /></Card>
            </div>
          </div>
        )}
      </ResourceView>
    </>
  );
}
