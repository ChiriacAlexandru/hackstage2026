import { useState } from 'react';
import { AlertTriangle, Check, X } from 'lucide-react';
import { fmtDate, fmtMoney } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Avatar, Badge, Button, Card, EmptyState, Modal, Notice, PageHeader, ResourceView, Tabs, TextArea } from '@/shared/components';
import { creatorApi } from '../api/client';
import type { CollabRequest } from '../api/types';
import { typeLabel, typeStatus } from './_shared';

type Tab = 'new' | 'accepted' | 'declined';

export default function Requests() {
  const r = useResource<CollabRequest[]>(creatorApi.getRequests, []);
  const [tab, setTab] = useState<Tab>('new');
  const [act, setAct] = useState<{ req: CollabRequest; decision: 'accepted' | 'declined' }>();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string>();
  const blocked = (q: CollabRequest) => !!q.violatesRestriction;

  const respond = async () => {
    if (!act) return;
    setBusy(true);
    try { await creatorApi.respondRequest(act.req.id, act.decision, note);
    r.setData((l) => l.map((x) => (x.id === act.req.id ? { ...x, status: act.decision } : x)));
    setBusy(false); setMsg(act.decision === 'accepted' ? `Ai acceptat cererea de la ${act.req.brand}. Colaborarea apare în Colaborări active.` : `Ai refuzat cererea de la ${act.req.brand}.`);
    setAct(undefined); setNote('');
    } catch (e) { setMsg(e instanceof Error ? e.message : 'Răspunsul nu a putut fi salvat.'); }
    finally { setBusy(false); }
  };
  const list = r.data.filter((x) => x.status === tab);
  const count = (s: Tab) => r.data.filter((x) => x.status === s).length;

  return (
    <>
      <PageHeader title="Cereri de colaborare" description="Brandurile îți trimit oferte pentru colaborări clasice sau reclame AI. Răspunde în maximum 72 de ore." />
      {msg && <Notice className="mb-4">{msg}</Notice>}
      <Tabs label="Filtru cereri" value={tab} onChange={setTab} tabs={[{ id: 'new', label: 'Noi', count: count('new') }, { id: 'accepted', label: 'Acceptate', count: count('accepted') }, { id: 'declined', label: 'Refuzate', count: count('declined') }]} />
      <ResourceView {...r}>
        {list.length === 0 ? <EmptyState title={tab === 'new' ? 'Nicio cerere nouă' : 'Nimic aici încă'} description="Un profil complet și conturi conectate cresc șansele de a primi oferte." /> : (
          <div className="space-y-4">
            {list.map((q) => (
              <Card key={q.id}>
                <div className="flex flex-wrap items-start gap-4">
                  <Avatar name={q.brand} size={44} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><h2 className="text-h3 font-semibold">{q.brand}</h2><Badge status={typeStatus[q.type]}>{typeLabel[q.type]}</Badge></div>
                    <p className="text-caption text-muted-light">{q.product} · {q.category} · primită {fmtDate(q.receivedAt)}</p>
                  </div>
                  <div className="text-right"><p className="text-h2 font-bold">{fmtMoney(q.budget)}</p><p className="text-caption text-muted-light">buget propus</p></div>
                </div>
                <dl className="mt-4 grid gap-3 rounded-control bg-surface-secondary p-4 sm:grid-cols-2">
                  <div><dt className="text-caption text-muted-light">Livrabile</dt><dd className="font-medium">{q.deliverables}</dd></div>
                  <div><dt className="text-caption text-muted-light">Termen</dt><dd className="font-medium">{fmtDate(q.deadline)}</dd></div>
                  <div className="sm:col-span-2"><dt className="text-caption text-muted-light">Mesaj</dt><dd>{q.message}</dd></div>
                </dl>
                {blocked(q) && <Notice tone="warning" className="mt-4"><span className="inline-flex items-start gap-2"><AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden />Această cerere încalcă restricțiile tale ({q.violatesRestriction}). Nu poate fi acceptată.</span></Notice>}
                {q.status === 'new' && (
                  <div className="mt-4 flex flex-wrap justify-end gap-2">
                    <Button variant="secondary" icon={<X size={18} aria-hidden />} onClick={() => setAct({ req: q, decision: 'declined' })}>Refuză</Button>
                    <Button icon={<Check size={18} aria-hidden />} disabled={blocked(q)} onClick={() => setAct({ req: q, decision: 'accepted' })}>Acceptă</Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </ResourceView>
      <Modal open={!!act} onClose={() => setAct(undefined)} title={act?.decision === 'accepted' ? 'Accepți colaborarea?' : 'Refuzi cererea?'}
        footer={<><Button variant="secondary" onClick={() => setAct(undefined)}>Anulează</Button><Button loading={busy} variant={act?.decision === 'declined' ? 'danger' : 'primary'} onClick={respond}>{act?.decision === 'accepted' ? 'Confirm acceptarea' : 'Refuză cererea'}</Button></>}>
        {act && (
          <div className="space-y-4">
            {act.decision === 'accepted' ? (
              <p>Accepți oferta de colaborare cu <strong>{act.req.brand}</strong>, cu bugetul propus de <strong>{fmtMoney(act.req.budget)}</strong>. Această acțiune nu procesează plăți.{act.req.type === 'ai_ad' && ' Pentru reclamele AI vei semna separat licența din Licențiere și vei aproba fiecare versiune a scenariului.'}</p>
            ) : <p>Brandul va fi notificat. Poți adăuga un motiv (opțional).</p>}
            <TextArea label={act.decision === 'accepted' ? 'Mesaj pentru brand (opțional)' : 'Motiv (opțional)'} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
        )}
      </Modal>
    </>
  );
}
