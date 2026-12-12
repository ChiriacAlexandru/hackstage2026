import { useState, type FormEvent, type ReactNode } from 'react';
import { toast } from 'sonner';
import { fmtDate, fmtMoney } from '@/config/app';
import { useResource } from '../hooks/useResource';
import { Badge, Button, Card, EmptyState, LinkButton, Modal, PageHeader, ResourceView, Tabs, TextArea, TextField } from '../components';
import { collabApi, getCollaborations, labels, type Collaboration, type Stage } from '../collaborations';

const titles = {
  accept: 'Acceptă oferta', decline: 'Refuză oferta', cancel: 'Retrage oferta',
  submit: 'Trimite livrarea', revise: 'Cere modificări', approve: 'Aprobă livrarea',
};
type Action = keyof typeof titles;
const states: Record<Stage, string> = {
  invited:'În așteptare', in_progress:'În lucru', in_review:'De verificat', revision:'Modificări cerute',
  completed:'Finalizată', declined:'Refuzată', cancelled:'Retrasă',
};

export default function CollaborationList({ view, offer }: {
  view: 'brand' | 'creator' | 'requests';
  offer?: (onSent: () => void, items: Collaboration[]) => ReactNode;
}) {
  const r = useResource(getCollaborations, [], { liveOnly: true });
  const brand = view === 'brand';
  const requests = view === 'requests';
  const [tab, setTab] = useState<string>(requests ? 'invited' : 'all');
  const [decision, setDecision] = useState<{item: Collaboration; action: Action}>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const groups = requests
    ? { invited:'Noi', accepted:'Acceptate', declined:'Refuzate', cancelled:'Retrase' }
    : brand ? { all:'Toate', ...labels }
    : { all:'Toate', in_progress:'În lucru', in_review:'De verificat', revision:'Modificări cerute', completed:'Finalizate' };
  const accepted = (c: Collaboration) => !['declined','invited','cancelled'].includes(c.status);
  const items = brand || requests ? r.data : r.data.filter(accepted);
  const matches = (key: string) => items.filter(c => key === 'all' || (key === 'accepted' ? accepted(c) : c.status === key));
  const shown = matches(tab);

  async function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!decision || busy) return;
    const {item, action} = decision;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    try {
      await collabApi('/' + item.id, 'PATCH', {action, ...data});
      setDecision(undefined);
      setTab(requests ? (action === 'accept' ? 'accepted' : 'declined') : 'all');
      r.reload();
      toast.success(action === 'accept' ? 'Ofertă acceptată. Continuă în Colaborări.' : 'Colaborarea a fost actualizată.');
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  return <>
    <PageHeader demo={false} title={brand ? 'Colaborări clasice' : requests ? 'Cereri primite' : 'Colaborări'}
      description={requests ? 'Verifică oferta și instrucțiunile înainte să accepți.' : 'Urmărește livrările și feedbackul. Sumele reprezintă onorarii propuse. Plățile se gestionează separat.'}
      actions={<div className="flex flex-wrap gap-2">
        <Button tone="dark" variant="secondary" onClick={r.reload}>Actualizează</Button>
        {brand ? offer?.(() => { setTab('all'); r.reload(); }, r.data)
          : <LinkButton tone="dark" to={requests ? '/creator/collaborations' : '/creator/requests'}>{requests ? 'Vezi colaborările' : 'Cereri primite'}</LinkButton>}
      </div>} />
    <Tabs label="Filtrează" value={tab} onChange={setTab}
      tabs={Object.entries(groups).map(([id,label]) => ({id,label,count:matches(id).length}))} />
    <ResourceView {...r}>
      {!shown.length ? <EmptyState title="Niciun rezultat" description="Verifică celelalte filtre sau actualizează lista." /> :
      <div className="grid gap-5 lg:grid-cols-2">
        {shown.map(c => {
          const actions: Action[] = brand
            ? c.status === 'invited' ? ['cancel'] : c.status === 'in_review' ? ['approve','revise'] : []
            : requests ? c.status === 'invited' ? ['accept','decline'] : []
            : ['in_progress','revision'].includes(c.status) ? ['submit'] : [];
          return <Card key={c.id} className="flex min-w-0 flex-col gap-4 break-words">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong>{brand ? '@' + c.creator : c.brand}</strong>
              <Badge status={c.status === 'completed' ? 'success' : ['declined','cancelled'].includes(c.status) ? 'neutral' : 'pending'}>{states[c.status]}</Badge>
            </div>
            <div><h2 className="text-h3 font-semibold">{c.campaign}</h2><p>{c.service} · <span className="capitalize">{c.platform}</span></p></div>
            <div className="flex flex-wrap justify-between gap-2 rounded-control bg-surface-secondary p-3">
              <strong>{fmtMoney(c.fee)}</strong><span>Termen {fmtDate(c.deadline)}</span>
            </div>
            <details><summary className="cursor-pointer font-semibold">Brief și instrucțiuni</summary><p className="mt-2 whitespace-pre-wrap">{c.brief}</p></details>
            {c.delivery && <a className="break-all underline" href={c.delivery} target="_blank" rel="noopener noreferrer">Livrare · {c.delivery}</a>}
            {c.feedback && <p className="whitespace-pre-wrap"><strong>Ultimul feedback · </strong>{c.feedback}</p>}
            <div className="mt-auto flex flex-wrap gap-2">
              {actions.map((action,i) => <Button key={action} size="sm" variant={i || action==='cancel' ? 'secondary':'primary'}
                onClick={() => { setError(''); setDecision({item:c,action}); }}>{titles[action]}</Button>)}
              <LinkButton size="sm" variant="secondary" to={(brand ? '/brand' : '/creator')+'/messages?collaboration='+c.id}>Mesaje</LinkButton>
              {brand && <LinkButton size="sm" variant="ghost" to={'/brand/campaigns/'+c.campaignId}>Vezi campania</LinkButton>}
              {requests && accepted(c) && <LinkButton size="sm" to="/creator/collaborations">Deschide colaborările</LinkButton>}
            </div>
          </Card>;
        })}
      </div>}
    </ResourceView>
    <Modal open={!!decision} onClose={() => !busy && setDecision(undefined)} title={decision ? titles[decision.action] : ''}>
      {decision && <form className="grid gap-4" onSubmit={confirm}>
        <p>{decision.item.campaign} · {decision.item.service} · {fmtMoney(decision.item.fee)}</p>
        {decision.action === 'submit' && <TextField name="delivery" type="url" label="Link HTTPS către livrare" placeholder="https://example.com/video" required maxLength={2000} pattern="https://.+" />}
        {decision.action === 'revise' && <TextArea name="feedback" label="Feedback pentru creator" required minLength={3} maxLength={1500} />}
        {decision.action === 'approve' && <p>Aprobarea încheie colaborarea. Nu se efectuează o plată.</p>}
        {error && <p role="alert">{error}</p>}
        <div className="flex gap-2"><Button type="submit" loading={busy}>Confirmă</Button>
          <Button type="button" variant="secondary" disabled={busy} onClick={() => setDecision(undefined)}>Înapoi</Button></div>
      </form>}
    </Modal>
  </>;
}
