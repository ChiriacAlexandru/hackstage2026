import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button, Card, CardHeader, ChipGroup, LinkButton, PageHeader, SelectField, TextArea, TextField } from '@/shared/components';
import { brandApi } from '../api/client';
import type { CampaignInput, CampaignRecord, Platform } from '../api/types';
import { platformLabel } from './_shared';

const platforms: Platform[] = ['instagram', 'tiktok', 'youtube', 'facebook'];

export default function CampaignNew({ draft, onSaved }: { draft?: CampaignRecord; onSaved?: (record: CampaignRecord) => void }) {
  const navigate = useNavigate();
  const [channels, setChannels] = useState<string[]>(draft?.channels.map(channel => platformLabel[channel]) ?? []);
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
    if (input.name.length < 3 || !input.productName || input.brief.length < 15) {
      toast.error('Completează produsul, numele (minimum 3 caractere) și brief-ul (minimum 15 caractere).');
      return;
    }
    if (input.deliverables.length > 30 || input.deliverables.some(line => line.length > 300)) {
      toast.error('Poți adăuga cel mult 30 de livrabile, fiecare de maximum 300 de caractere.');
      return;
    }
    if (!input.channels.length || input.endDate < input.startDate) {
      toast.error(!input.channels.length ? 'Alege cel puțin un canal.' : 'Data de final trebuie să fie cel puțin egală cu data de început.');
      return;
    }
    setSaving(true);
    try {
      const created = draft ? await brandApi.editDraft(draft.id, input) : await brandApi.createCampaign(input);
      toast.success('Campania a fost salvată.');
      if (draft) onSaved?.(created);
      else navigate('/brand/campaigns/' + created.id);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Campania nu a putut fi salvată.');
    } finally {
      setSaving(false);
    }
  }

  return <>
    <PageHeader demo={false} title={draft ? "Editare draft" : "Creare campanie"} description="Poți modifica detaliile până la activare. Activarea nu publică reclame pe platformele selectate."
      actions={<LinkButton to="/brand/campaigns" tone="dark" variant="secondary">Înapoi la campanii</LinkButton>} />
    <Card>
      <CardHeader title="Detalii campanie" />
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <TextField name="name" defaultValue={draft?.name} label="Nume campanie" required minLength={3} maxLength={150} />
        <TextField name="productName" defaultValue={draft?.productName} label="Produs promovat" required maxLength={150} />
        <SelectField name="objective" defaultValue={draft?.objective} label="Obiectiv" options={['Lansare produs', 'Awareness', 'Conversii', 'Retargeting'].map((value) => ({ value, label: value }))} />
        <SelectField name="type" defaultValue={draft?.type} label="Tip campanie" options={[
          { value: 'classic', label: 'Colaborări clasice' }, { value: 'ai_ads', label: 'Reclame AI' }, { value: 'hybrid', label: 'Hibrid' },
        ]} />
        <TextField name="startDate" defaultValue={draft?.startDate} label="Data de început" type="date" required />
        <TextField name="endDate" defaultValue={draft?.endDate} label="Data de final" type="date" required />
        <TextField name="budget" defaultValue={draft?.budget} label="Buget total (RON)" type="number" step="0.01" min={500} max={9999999999.99} required />
        <TextField name="targetAudience" defaultValue={draft?.targetAudience} label="Public țintă" maxLength={1000} />
        <div className="sm:col-span-2"><ChipGroup legend="Canale de distribuție" options={platforms.map((platform) => platformLabel[platform])} value={channels} onChange={setChannels} /></div>
        <TextArea name="brief" defaultValue={draft?.brief} label="Brief" required minLength={15} maxLength={5000} />
        <TextArea name="deliverables" defaultValue={draft?.deliverables.join("\n")} label="Livrabile (câte unul pe linie)" />
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <Button type="submit" value="draft" variant="secondary" disabled={saving}>Salvează ca draft</Button>
          <Button type="submit" value="active" loading={saving}>Lansează campania</Button>
        </div>
      </form>
    </Card>
  </>;
}
