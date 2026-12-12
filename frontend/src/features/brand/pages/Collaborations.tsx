import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { fmtMoney } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Button, LinkButton, Modal, ResourceView, SelectField, TextArea, TextField } from '@/shared/components';
import CollaborationList from '@/shared/pages/CollaborationList';
import { collabApi, type CreatorOption, type Collaboration } from '@/shared/collaborations';
import { brandApi } from '../api/client';
import { platformLabel } from './_shared';

export default function Collaborations() {
  const [params, setParams] = useSearchParams();
  const initial = params.get('campaign');
  const [open, setOpen] = useState(!!initial);
  function close() {
    setOpen(false);
    if (initial) setParams({}, {replace:true});
  }
  return <CollaborationList view="brand" offer={(onSent, items) => <>
    <Button tone="dark" onClick={() => setOpen(true)}>Ofertă nouă</Button>
    {open && <OfferForm initial={initial} items={items} close={close} sent={() => { close(); onSent(); }} />}
  </>} />;
}

async function options() {
  const [campaigns, creators] = await Promise.all([brandApi.getCampaigns(), collabApi<CreatorOption[]>('/creators')]);
  const today = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Bucharest'}).format(new Date());
  return { creators, today, campaigns: campaigns.filter(c => c.status === 'active' && c.type !== 'ai_ads' && c.endDate >= today) };
}

function OfferForm({ initial, items, close, sent }: {
  initial: string | null; items: Collaboration[]; close: () => void; sent: () => void;
}) {
  const r = useResource<Awaited<ReturnType<typeof options>>>(options, {campaigns:[],creators:[],today:''}, {liveOnly:true});
  const [selected, setSelected] = useState(initial ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const {campaigns, creators, today} = r.data;
  const campaign = campaigns.find(c => c.id === selected);
  const reserved = items.filter(c => c.campaignId === selected && !['declined','cancelled'].includes(c.status))
    .reduce((sum,c) => sum + Math.round(c.fee * 100), 0);
  const remaining = campaign ? (Math.round(campaign.budget * 100) - reserved) / 100 : 0;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (busy || !campaign) return;
    if (String(values.service).trim().length < 3 || String(values.brief).trim().length < 15) {
      setError('Serviciul trebuie să aibă minimum 3 caractere și brief-ul minimum 15.'); return;
    }
    setBusy(true);
    try {
      await collabApi('', 'POST', {...values, campaignId: selected, fee: Number(values.fee)});
      toast.success('Oferta apare acum în cererile creatorului.');
      sent();
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  return <Modal open onClose={() => !busy && close()} size="lg" title="Ofertă de colaborare">
    <ResourceView {...r}>
      {!campaigns.length ? <div className="space-y-4">
        <p>Ai nevoie de o campanie activă, clasică sau hibridă, cu termenul încă valabil.</p>
        <LinkButton to="/brand/campaigns/new">Creează campanie</LinkButton>
      </div> : !creators.length ? <p>Nu există creatori cu email confirmat.</p> :
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <SelectField label="Campanie" required value={campaign ? selected : ''} name="campaignId"
          onChange={e => { setSelected(e.target.value); setError(''); }}
          options={[{value:'',label:'Alege campania'},...campaigns.map(c => ({value:c.id,label:c.name}))]} />
        <SelectField name="creatorId" label="Creator" required
          options={[{value:'',label:'Alege creatorul'},...creators.map(c => ({value:c.id,label:c.name+' (@'+c.username+')'}))]} />
        {campaign && <>
          <TextField name="service" label="Serviciu / livrabil" required minLength={3} maxLength={250} />
          <SelectField key={'platform'+selected} name="platform" label="Platformă" required
            options={campaign.channels.map(value => ({value,label:platformLabel[value]}))} />
          <TextField name="fee" label="Buget propus (RON)" type="number" step="0.01" min={300} max={remaining} required
            hint={'Disponibil ' + fmtMoney(remaining) + ' · minimum 300 RON'} />
          <TextField key={'date'+selected} name="deadline" label="Termen livrare" type="date" required
            min={campaign.startDate > today ? campaign.startDate : today} max={campaign.endDate} defaultValue={campaign.endDate} />
          <TextArea key={'brief'+selected} name="brief" label="Brief și instrucțiuni" className="sm:col-span-2"
            defaultValue={campaign.brief} required minLength={15} maxLength={5000} />
          {remaining < 300 && <p role="alert">Bugetul disponibil este sub minimul de 300 RON.</p>}
        </>}
        {error && <p className="sm:col-span-2" role="alert">{error}</p>}
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" disabled={!campaign || remaining < 300} loading={busy}>Trimite oferta</Button>
          <Button type="button" disabled={busy} variant="secondary" onClick={close}>Anulează</Button>
        </div>
      </form>}
    </ResourceView>
  </Modal>;
}
