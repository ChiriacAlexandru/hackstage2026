import { useState, type FormEvent } from 'react';
import { API_BASE_URL, fmtDate, fmtMoney } from '@/config/app';
import { useResource } from '../hooks/useResource';
import { Button, Card, Checkbox, PageHeader, ResourceView, SelectField, TextField } from '../components';
import { collabApi, type CreatorOption } from '../collaborations';

const states = {pending:'De semnat', scheduled:'Programată', active:'Activă', expired:'Expirată', declined:'Refuzată', revoked:'Revocată'};
type License = {
  id:string; brand:string; creator:string; product:string; territory:string; channel:string;
  starts:string; ends:string; fee:number; image:boolean; voice:boolean; status:keyof typeof states;
};
async function request<T>(path = '', method = 'GET', body?: object): Promise<T> {
  const res = await fetch(API_BASE_URL + '/licenses' + path, {
    method, credentials:'include', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body),
  });
  const result = await res.json();
  if (!res.ok) throw new Error([result.message ?? 'Cererea a eșuat.'].flat().join(' '));
  return result;
}
const list = () => request<License[]>();
const creators = () => collabApi<CreatorOption[]>('/creators');

export default function LicenseList({brand}: {brand:boolean}) {
  const licenses = useResource(list, [], {liveOnly:true});
  const [offer, showOffer] = useState(false);
  return <>
    <PageHeader demo={false} title="Licențe pentru imagine și voce"
      description="Verifică drepturile solicitate, perioada și taxa propusă."
      actions={<div className="flex gap-2">
        <Button tone="dark" variant="secondary" onClick={licenses.reload}>Actualizează</Button>
        {brand && <Button tone="dark" onClick={() => showOffer(!offer)}>{offer ? 'Închide formularul' : 'Solicită licență'}</Button>}
      </div>} />
    {offer && <OfferForm done={() => {showOffer(false); licenses.reload();}} />}
    <ResourceView {...licenses}>
      <div className="grid gap-4 lg:grid-cols-2">
        {!licenses.data.length && <Card>Nicio licență înregistrată.</Card>}
        {licenses.data.map(l => <LicenseCard key={l.id} license={l} brand={brand} reload={licenses.reload} />)}
      </div>
    </ResourceView>
  </>;
}

function OfferForm({done}: {done:() => void}) {
  const options = useResource(creators, [], {liveOnly:true});
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const today = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Bucharest'}).format(new Date());
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      await request('', 'POST', {...fields, fee:Number(fields.fee), image:!!fields.image, voice:!!fields.voice});
      done();
    } catch (e) {setError((e as Error).message);}
    finally {setBusy(false);}
  }
  return <Card className="mb-5">
    <ResourceView {...options}>
      {!options.data.length ? <p>Nu există creatori cu email confirmat.</p> :
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
        <SelectField name="creatorId" label="Creator" required
          options={[{value:'',label:'Alege creatorul'}, ...options.data.map(c=>({value:c.id,label:'@'+c.username}))]} />
        <TextField name="product" label="Produs promovat" required minLength={2} maxLength={150} />
        <TextField name="territory" label="Teritoriu" required minLength={2} maxLength={150} />
        <SelectField name="channel" label="Canal" options={['Instagram','TikTok','YouTube','Facebook'].map(value=>({value,label:value}))} />
        <TextField name="starts" label="Data de început" type="date" min={today} required />
        <TextField name="ends" label="Data de expirare" type="date" min={today} required />
        <TextField name="fee" label="Taxă propusă (RON)" type="number" min={500} step="0.01" required />
        <div><Checkbox name="image" label="Imagine" /><Checkbox name="voice" label="Voce" /></div>
        {error && <p role="alert" className="sm:col-span-2">{error}</p>}
        <div><Button type="submit" loading={busy}>Trimite cererea</Button></div>
      </form>}
    </ResourceView>
  </Card>;
}

function LicenseCard({license:l,brand,reload}: {license:License; brand:boolean; reload:()=>void}) {
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  async function decide(action:string, fields?:FormData) {
    if (busy) return;
    if (action === 'revoke' && !window.confirm('Revoci acordul pentru această licență?')) return;
    setBusy(true);
    setError('');
    try {
      await request('/'+l.id,'PATCH',{action,image:!!fields?.get('image'),voice:!!fields?.get('voice'),terms:!!fields?.get('terms')});
      reload();
    } catch (e) {setError((e as Error).message);}
    finally {setBusy(false);}
  }
  return <Card className="space-y-3">
    <h2 className="font-semibold">{l.product} · {states[l.status]}</h2>
    <p>{brand ? '@'+l.creator : l.brand} · {l.territory} · {l.channel}</p>
    <p>{[l.image && 'Imagine', l.voice && 'Voce'].filter(Boolean).join(' și ')} · {fmtMoney(l.fee)}</p>
    <p>{fmtDate(l.starts)} – {fmtDate(l.ends)}</p>
    {!brand && l.status==='pending' && <form className="space-y-2" onSubmit={e=>{e.preventDefault(); void decide('accept',new FormData(e.currentTarget));}}>
      {l.image && <Checkbox name="image" label="Sunt de acord cu folosirea imaginii" required />}
      {l.voice && <Checkbox name="voice" label="Sunt de acord cu folosirea vocii" required />}
      <Checkbox name="terms" label="Accept produsul, teritoriul, canalul, perioada și taxa afișate" required />
      <div className="flex gap-2">
        <Button type="submit" loading={busy}>Acordă licența</Button>
        <Button type="button" disabled={busy} variant="secondary" onClick={()=>decide('decline')}>Refuză</Button>
      </div>
    </form>}
    {!brand && ['active','scheduled'].includes(l.status) &&
      <Button variant="danger" loading={busy} onClick={()=>decide('revoke')}>Revocă</Button>}
    {error && <p role="alert">{error}</p>}
  </Card>;
}
