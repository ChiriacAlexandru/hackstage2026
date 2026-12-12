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
  const resource = useResource<CampaignRecord | null>(() => brandApi.getCampaign(id), null);
  const campaign = resource.data;
  const [saving, setSaving] = useState(false);

  async function changeStatus(status: CampaignStatus) {
    if (!campaign) return;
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
    <PageHeader title={campaign?.name ?? 'Detalii campanie'} description={campaign?.productName}
      actions={<LinkButton to="/brand/campaigns" tone="dark" variant="secondary">Înapoi la campanii</LinkButton>} />
    <ResourceView {...resource}>
      {campaign && <Card className="space-y-4">
        <CardHeader title="Brief și livrabile" action={<Badge status="neutral" icon={false}>{labels[campaign.status]}</Badge>} />
        <p>{campaign.brief}</p>
        <dl className="grid gap-3 rounded-control bg-surface-secondary p-4 sm:grid-cols-2">
          <div><dt>Obiectiv</dt><dd className="font-semibold">{campaign.objective}</dd></div>
          <div><dt>Buget planificat</dt><dd className="font-semibold">{fmtMoney(campaign.budget)}</dd></div>
          <div><dt>Perioadă</dt><dd>{fmtDate(campaign.startDate)} – {fmtDate(campaign.endDate)}</dd></div>
          <div><dt>Canale</dt><dd>{campaign.channels.map((channel) => platformLabel[channel]).join(', ')}</dd></div>
          {campaign.targetAudience && <div><dt>Public țintă</dt><dd>{campaign.targetAudience}</dd></div>}
        </dl>
        {campaign.deliverables.length > 0 && <ul className="list-disc ps-5">{campaign.deliverables.map((item, index) => <li key={index}>{item}</li>)}</ul>}
        <div className="flex flex-wrap gap-3">
          {(campaign.status === 'draft' || campaign.status === 'paused') && <Button disabled={saving} onClick={() => changeStatus('active')}>Activează</Button>}
          {campaign.status === 'active' && <Button disabled={saving} onClick={() => changeStatus('paused')}>Pune pe pauză</Button>}
          {(campaign.status === 'paused' || campaign.status === 'active') && <Button disabled={saving} variant="secondary" onClick={() => changeStatus('completed')}>Finalizează</Button>}
        </div>
      </Card>}
    </ResourceView>
  </>;
}
