import CampaignNew from './CampaignNew';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { fmtDate, fmtMoney } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Badge, Button, Card, CardHeader, LinkButton, PageHeader, ResourceView } from '@/shared/components';
import { brandApi } from '../api/client';
import type { CampaignRecord, CampaignStatus } from '../api/types';
import { platformLabel } from './_shared';

const labels: Record<CampaignStatus, string> = {
  draft: 'Draft', active: 'Activă', paused: 'În pauză', completed: 'Finalizată',
};

export default function CampaignDetail() {
  const { id = '' } = useParams();
  return <CampaignRecordView key={id} id={id} />;
}

function CampaignRecordView({ id }: { id: string }) {
  const resource = useResource<CampaignRecord | null>(() => brandApi.getCampaign(id), null, { liveOnly: true });
  const campaign = resource.data;
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Bucharest' }).format(new Date());
  let invitationBlocked = '';
  if (campaign?.type === 'ai_ads') invitationBlocked = 'Alege o campanie clasică sau hibridă pentru a invita creatori.';
  else if (campaign?.status === 'draft') invitationBlocked = 'Activează draftul ca să poți invita un creator.';
  else if (campaign?.status === 'paused') invitationBlocked = 'Reactivează campania ca să poți invita un creator.';
  else if (campaign?.status === 'completed') invitationBlocked = 'Campania este finalizată.';
  else if (campaign && campaign.endDate < today) invitationBlocked = 'Perioada campaniei a expirat.';
  const [saving, setSaving] = useState(false);

  const [editing, setEditing] = useState(false);
  if (editing && campaign?.status === 'draft') {
    return <CampaignNew draft={campaign} onSaved={record => { resource.setData(record); setEditing(false); }} />;
  }

  async function changeStatus(status: CampaignStatus) {
    if (!campaign) return;
    if (status === 'completed' && !window.confirm('Finalizezi campania? Nu o vei putea reactiva.')) return;
    setSaving(true);
    try {
      resource.setData(await brandApi.updateCampaignStatus(campaign.id, status));
      toast.success('Starea campaniei a fost actualizată.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Starea campaniei nu a putut fi actualizată.');
    } finally {
      setSaving(false);
    }
  }

  return <>
    <PageHeader demo={false} title={campaign?.name ?? 'Detalii campanie'} description={campaign?.productName}
      actions={<LinkButton to="/brand/campaigns" tone="dark" variant="secondary">Înapoi la campanii</LinkButton>} />
    <ResourceView {...resource}>
      {campaign && <Card className="space-y-4">
        <CardHeader title="Brief și livrabile" action={<Badge status="neutral" icon={false}>{labels[campaign.status]}</Badge>} />
        <p className="whitespace-pre-wrap">{campaign.brief}</p>
        <dl className="grid gap-3 rounded-control bg-surface-secondary p-4 sm:grid-cols-2">
          <div><dt>Tip campanie</dt><dd>{{ classic: 'Colaborări clasice', hybrid: 'Hibrid', ai_ads: 'Reclame AI' }[campaign.type]}</dd></div>
          <div><dt>Obiectiv</dt><dd className="font-semibold">{campaign.objective}</dd></div>
          <div><dt>Buget planificat</dt><dd className="font-semibold">{fmtMoney(campaign.budget)}</dd></div>
          <div><dt>Perioadă</dt><dd>{fmtDate(campaign.startDate)} – {fmtDate(campaign.endDate)}</dd></div>
          <div><dt>Canale</dt><dd>{campaign.channels.map((channel) => platformLabel[channel]).join(', ')}</dd></div>
          {campaign.targetAudience && <div><dt>Public țintă</dt><dd>{campaign.targetAudience}</dd></div>}
        </dl>
        {campaign.deliverables.length > 0 && <ul className="list-disc ps-5">{campaign.deliverables.map((item, index) => <li key={index}>{item}</li>)}</ul>}
        {invitationBlocked && <p className="text-sm text-muted-light">{invitationBlocked}</p>}
        <div className="flex flex-wrap gap-3">
          {!invitationBlocked && <LinkButton to={'/brand/collaborations?campaign=' + campaign.id}>Invită creator</LinkButton>}
          {campaign.status === 'draft' && <Button disabled={saving} variant="secondary" onClick={() => setEditing(true)}>Editează draftul</Button>}
          {(campaign.status === 'draft' || campaign.status === 'paused') && <Button disabled={saving} onClick={() => changeStatus('active')}>Activează</Button>}
          {campaign.status === 'active' && <Button disabled={saving} onClick={() => changeStatus('paused')}>Pune pe pauză</Button>}
          {(campaign.status === 'paused' || campaign.status === 'active') && <Button disabled={saving} variant="secondary" onClick={() => changeStatus('completed')}>Finalizează</Button>}
        </div>
      </Card>}
    </ResourceView>
  </>;
}
