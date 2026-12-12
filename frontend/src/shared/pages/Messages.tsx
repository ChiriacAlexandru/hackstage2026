import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { API_BASE_URL } from '@/config/app';
import { useSession } from '@/core/session';
import { Button, Card, PageHeader, ResourceView, SelectField, TextArea } from '../components';
import { useResource } from '../hooks/useResource';
import { getCollaborations } from '../collaborations';

type Message = {id:string; mine:boolean; sentAt:string; body:string};
type Page = {messages:Message[]; hasMore:boolean};
async function chat<T>(id:string, body?:string, before?:string): Promise<T> {
  const response = await fetch(API_BASE_URL + '/messages/' + encodeURIComponent(id) + (before ? '?before='+encodeURIComponent(before) : ''), {
    credentials:'include', method:body === undefined ? 'GET' : 'POST',
    headers:body === undefined ? undefined : {'Content-Type':'application/json'},
    body:body === undefined ? undefined : JSON.stringify({body}),
  });
  const result = await response.json();
  if (!response.ok) throw new Error([result.message ?? 'Cererea a eșuat.'].flat().join(' '));
  return result;
}

export default function Messages() {
  const {session} = useSession();
  const [params,setParams] = useSearchParams();
  const threads = useResource(getCollaborations, [], {liveOnly:true});
  const options = threads.data.map(c=>({value:c.id,label:c.campaign+' · '+(session.role==='brand'?'@'+c.creator:c.brand)+' · '+c.service}));
  const selected = options.find(o=>o.value===params.get('collaboration'));
  return <>
    <PageHeader demo={false} title="Mesagerie" description="Discută cu celălalt participant dintr-o colaborare." />
    <ResourceView {...threads}>
      {options.length ? <div className="space-y-4">
        <SelectField label="Conversație" value={selected?.value ?? ''}
          onChange={e=>setParams(e.target.value ? {collaboration:e.target.value} : {})}
          options={[{value:'',label:'Alege colaborarea'},...options]} />
        {selected ? <Thread key={selected.value} id={selected.value} /> :
          <p>{params.has('collaboration') ? 'Conversația nu este disponibilă.' : 'Alege o colaborare pentru a vedea mesajele.'}</p>}
      </div> : <Card>Conversațiile apar după trimiterea unei oferte de colaborare.</Card>}
    </ResourceView>
  </>;
}

function Thread({id}: {id:string}) {
  const thread = useResource(() => chat<Page>(id), {messages:[],hasMore:false}, {liveOnly:true});
  const [draft,setDraft] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const {messages,hasMore} = thread.data;
  async function send(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !draft.trim()) return;
    setBusy(true);
    setError('');
    try {
      await chat<Message>(id,draft.trim());
      setDraft('');
      thread.reload();
    } catch (e) {setError((e as Error).message);}
    finally {setBusy(false);}
  }
  async function older() {
    if (busy || !messages.length) return;
    setBusy(true);
    setError('');
    try {
      const page = await chat<Page>(id,undefined,messages[0].id);
      thread.setData({messages:[...page.messages,...messages],hasMore:page.hasMore});
    } catch (e) {setError((e as Error).message);}
    finally {setBusy(false);}
  }
  return <Card className="space-y-4">
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" disabled={busy || thread.status==='loading'} onClick={thread.reload}>Actualizează</Button>
      {hasMore && <Button variant="secondary" disabled={busy || thread.status!=='success'} onClick={older}>Mesaje mai vechi</Button>}
    </div>
    <ResourceView {...thread}>
      {!messages.length ? <p>Nu există încă mesaje.</p> :
      <ol aria-label="Mesaje" className="space-y-3">
        {messages.map(m=><li key={m.id} className={'rounded-control bg-surface-secondary p-3 '+(m.mine?'ms-8':'me-8')}>
          <div className="text-caption"><strong>{m.mine?'Tu':'Interlocutor'}</strong> · <time dateTime={m.sentAt}>{new Date(m.sentAt).toLocaleString('ro-RO')}</time></div>
          <p className="whitespace-pre-wrap break-words">{m.body}</p>
        </li>)}
      </ol>}
    </ResourceView>
    <form className="space-y-3" onSubmit={send}>
      <TextArea label="Mesaj" value={draft} onChange={e=>setDraft(e.target.value)} required maxLength={2000} />
      {error && <p role="alert">{error}</p>}
      <Button type="submit" disabled={!draft.trim() || thread.status==='loading'} loading={busy}>Trimite mesajul</Button>
    </form>
  </Card>;
}
