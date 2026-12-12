import { useState } from 'react';
import { API_BASE_URL, fmtDate, fmtMoney } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Badge, Button, Card, EmptyState, PageHeader, ResourceView, Stat, Tabs } from '@/shared/components';

const labels: Record<string,string> = {
  invited:'Invitație', pending:'De semnat', in_progress:'În lucru', in_review:'De verificat',
  revision:'Modificări cerute', completed:'Finalizată', declined:'Refuzată', cancelled:'Retrasă',
  active:'Activă', scheduled:'Programată', expired:'Expirată', revoked:'Revocată',
};
type Entry = {
  kind:'collaboration'|'license'; id:string; title:string; brand:string; description:string;
  amountBani:string; date:string; status:string;
};
async function getEarnings():Promise<Entry[]> {
  const response = await fetch(API_BASE_URL+'/creator/earnings',{credentials:'include'});
  if (!response.ok) throw new Error('Veniturile nu au putut fi încărcate.');
  return response.json();
}

export default function Earnings() {
  const r = useResource(getEarnings,[],{liveOnly:true});
  const [filter,setFilter] = useState<'all'|Entry['kind']>('all');
  const visible = r.data.filter(entry=>filter==='all' || entry.kind===filter);
  const sum = (statuses:string[]) => r.data.filter(entry=>statuses.includes(entry.status))
    .reduce((total,entry)=>total+Number(entry.amountBani),0)/100;
  return <>
    <PageHeader demo={false} title="Venituri" description="Onorariile brute din colaborări și taxele propuse pentru licențe."
      actions={<Button tone="dark" variant="secondary" onClick={r.reload}>Actualizează</Button>} />
    <ResourceView {...r}>
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <Stat label="Oferte în așteptare" value={fmtMoney(sum(['invited','pending']))} />
        <Stat label="Acorduri în desfășurare" value={fmtMoney(sum(['in_progress','in_review','revision','scheduled','active']))} />
        <Stat label="Colaborări finalizate" value={fmtMoney(sum(['completed']))} hint="Onorarii aprobate, înainte de încasare." />
      </div>
      <Tabs value={filter} onChange={setFilter} label="Tip venit"
        tabs={[{id:'all',label:'Toate'},{id:'collaboration',label:'Colaborări'},{id:'license',label:'Licențe'}]} />
      {!visible.length ? <EmptyState title="Nicio înregistrare" description="Ofertele de colaborare și cererile de licență apar aici." /> :
      <Card><ul className="divide-y divide-border-light">
        {visible.map(entry=><li key={entry.kind+entry.id} className="flex flex-wrap items-start justify-between gap-3 py-4">
          <div>
            <strong>{entry.title}</strong>
            <p>{entry.brand} · {entry.description}</p>
            <p className="text-caption text-muted-light">{entry.kind==='license'?'Licență':'Colaborare'} · {fmtDate(entry.date)}</p>
          </div>
          <div className="text-right">
            <strong>{fmtMoney(Number(entry.amountBani)/100)}</strong>
            <div><Badge status="neutral" icon={false}>{labels[entry.status] ?? entry.status}</Badge></div>
          </div>
        </li>)}
      </ul></Card>}
    </ResourceView>
  </>;
}
