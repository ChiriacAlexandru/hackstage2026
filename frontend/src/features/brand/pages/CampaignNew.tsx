import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button, Card, CardHeader, ChipGroup, LinkButton, PageHeader, SelectField, TextArea, TextField } from '@/shared/components';
import { brandApi } from '../api/client';
import type { CampaignInput, Platform } from '../api/types';
import { platformLabel } from './_shared';

const platforms: Platform[] = ['instagram', 'tiktok', 'youtube', 'facebook'];

export default function CampaignNew() {
  const navigate = useNavigate();
  const [channels, setChannels] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? '').trim();
    const status = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'active' ? 'active' : 'draft';
    const input: CampaignInput = {
      name: value('name'), productName: value('productName'),
      objective: value('objective') as CampaignInput['objective'],
      type: value('type') as CampaignInput['type'],
      budget: Number(value('budget')), startDate: value('startDate'), endDate: value('endDate'),
      brief: value('brief'), targetAudience: value('targetAudience'), status,
      channels: platforms.filter((platform) => channels.includes(platformLabel[platform])),
      deliverables: value('deliverables').split('\n').map((line) => line.trim()).filter(Boolean),
    };
    if (!input.channels.length || input.endDate < input.startDate) {
      toast.error('Alege cel puțin un canal și verifică intervalul campaniei.');
      return;
    }
    setSaving(true);
    try {
      const created = await brandApi.createCampaign(input);
      toast.success('Campania a fost salvată.');
      navigate('/brand/campaigns/' + created.id);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Campania nu a putut fi salvată.');
    } finally {
      setSaving(false);
    }
  }

  return <>
    <PageHeader title="Creare campanie" description="Definește produsul, bugetul și brief-ul."
      actions={<LinkButton to="/brand/campaigns" tone="dark" variant="secondary">Înapoi la campanii</LinkButton>} />
    <Card>
      <CardHeader title="Detalii campanie" />
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <TextField name="name" label="Nume campanie" required minLength={3} maxLength={150} />
        <TextField name="productName" label="Produs promovat" required maxLength={150} />
        <SelectField name="objective" label="Obiectiv" options={['Lansare produs', 'Awareness', 'Conversii', 'Retargeting'].map((value) => ({ value, label: value }))} />
        <SelectField name="type" label="Tip campanie" options={[
          { value: 'classic', label: 'Colaborări clasice' }, { value: 'ai_ads', label: 'Reclame AI' }, { value: 'hybrid', label: 'Hibrid' },
        ]} />
        <TextField name="startDate" label="Data de început" type="date" required />
        <TextField name="endDate" label="Data de final" type="date" required />
        <TextField name="budget" label="Buget total (RON)" type="number" step="0.01" min={500} max={9999999999.99} required />
        <TextField name="targetAudience" label="Public țintă" maxLength={1000} />
        <div className="sm:col-span-2"><ChipGroup legend="Canale de distribuție" options={platforms.map((platform) => platformLabel[platform])} value={channels} onChange={setChannels} /></div>
        <TextArea name="brief" label="Brief" required minLength={15} maxLength={5000} />
        <TextArea name="deliverables" label="Livrabile (câte unul pe linie)" />
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <Button type="submit" value="draft" variant="secondary" disabled={saving}>Salvează ca draft</Button>
          <Button type="submit" value="active" loading={saving}>Lansează campania</Button>
        </div>
      </form>
    </Card>
  </>;
}
