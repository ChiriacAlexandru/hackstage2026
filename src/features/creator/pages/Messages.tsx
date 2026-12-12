import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Coins, Send } from 'lucide-react';
import { useResource } from '@/shared/hooks/useResource';
import { Avatar, Button, EmptyState, ErrorState, LoadingState, PageHeader, ResourceView, cn } from '@/shared/components';
import { creatorApi } from '../api/client';
import type { Conversation, Message } from '../api/types';

const time = (iso: string) => new Intl.DateTimeFormat('ro-RO', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }).format(new Date(iso));

export default function Messages() {
  const [params, setParams] = useSearchParams();
  const requestedBrand = params.get('brand');
  const r = useResource<Conversation[]>(creatorApi.getConversations, []);
  const [active, setActive] = useState<string>();
  const conv = r.data.find((c) => c.id === active);
  const open = (id: string) => {
    setActive(id);
    r.setData((l) => l.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
    void creatorApi.markConversationRead(id);
  };
  useEffect(() => {
    if (r.status !== 'success') return;
    if (requestedBrand) {
      const match = r.data.find((c) => c.brand.toLowerCase().includes(requestedBrand.toLowerCase()));
      if (match) open(match.id);
      setParams({}, { replace: true });
      return;
    }
    if (!active && r.data.length && window.matchMedia('(min-width: 768px)').matches) open(r.data[0].id);
  }, [r.status, r.data.length, requestedBrand]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <PageHeader title="Mesagerie" description="Brandurile plătesc credite ca să inițieze o conversație cu tine. Răspunsurile tale sunt gratuite." />
      <ResourceView {...r}>
        {r.data.length === 0 ? <EmptyState title="Nicio conversație" description="Când un brand îți scrie (după ce plătește costul în credite), conversația apare aici." /> : (
          <div className="on-light grid h-[calc(100dvh-220px)] min-h-[480px] overflow-hidden rounded-card border border-border-light bg-surface text-on-light md:grid-cols-[320px_1fr]">
            <ul className={cn('overflow-y-auto border-r border-border-light', active && 'hidden md:block')} aria-label="Conversații">
              {r.data.map((c) => (
                <li key={c.id}>
                  <button onClick={() => open(c.id)} aria-current={c.id === active || undefined} className={cn('flex w-full items-start gap-3 border-b border-border-light p-4 text-left transition-ui hover:bg-surface-secondary', c.id === active && 'bg-primary-light hover:bg-primary-light')}>
                    <Avatar name={c.brand} size={40} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2"><span className="truncate font-semibold">{c.brand}</span><span className="shrink-0 text-caption">{time(c.updatedAt)}</span></span>
                      <span className="block truncate text-caption">{c.contact}</span>
                      <span className={cn('block truncate text-caption', c.unread ? 'font-semibold' : '')}>{c.lastMessage}</span>
                    </span>
                    {c.unread > 0 && <span className="mt-1 rounded-pill bg-on-light px-2 text-caption font-semibold text-on-dark">{c.unread}<span className="sr-only"> necitite</span></span>}
                  </button>
                </li>
              ))}
            </ul>
            <div className={cn('flex min-h-0 flex-col', !active && 'hidden md:flex')}>
              {conv ? <Thread key={conv.id} conv={conv} onBack={() => setActive(undefined)} /> : <p className="m-auto p-6 text-muted-light">Alege o conversație.</p>}
            </div>
          </div>
        )}
      </ResourceView>
    </>
  );
}

function Thread({ conv, onBack }: { conv: Conversation; onBack: () => void }) {
  const r = useResource<Message[]>(() => creatorApi.getMessages(conv.id), []);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState<string>();
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [r.data]);

  const send = async () => {
    if (!text.trim()) return;
    setSending(true); setErr(undefined);
    try { const m = await creatorApi.sendMessage(conv.id, text.trim()); r.setData((l) => [...l, m]); setText(''); }
    catch { setErr('Mesajul nu a fost trimis. Încearcă din nou.'); }
    setSending(false);
  };

  return (
    <>
      <div className="flex items-center gap-3 border-b border-border-light p-3 sm:p-4">
        <button onClick={onBack} className="inline-flex size-11 items-center justify-center rounded-control hover:bg-surface-secondary md:hidden" aria-label="Înapoi la conversații"><ArrowLeft size={20} aria-hidden /></button>
        <Avatar name={conv.brand} size={36} />
        <div className="min-w-0 flex-1"><h2 className="truncate font-semibold">{conv.brand}</h2><p className="truncate text-caption text-muted-light">{conv.contact}</p></div>
      </div>
      <div className="flex items-center gap-2 bg-surface-secondary px-4 py-2 text-caption"><Coins size={16} aria-hidden />Brandul a plătit {conv.creditsPaid} credite pentru această conversație. Tu primești partea ta după comision.</div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4" aria-live="polite">
        {r.status === 'loading' ? <LoadingState rows={2} /> : r.status === 'error' ? <ErrorState onRetry={r.reload} /> : r.data.length === 0 ? <p className="text-center text-muted-light">Niciun mesaj încă.</p> : (
          <ul className="space-y-3">
            {r.data.map((m) => (
              <li key={m.id} className={cn('flex', m.from === 'creator' ? 'justify-end' : 'justify-start')}>
                <div className={cn('max-w-[80%] rounded-card px-4 py-2.5', m.from === 'creator' ? 'rounded-br-sm bg-on-light text-on-dark' : 'rounded-bl-sm border border-border-light bg-surface-secondary')}>
                  <p>{m.text}</p><p className={cn('mt-1 text-right text-caption', m.from === 'creator' ? 'text-muted-dark' : 'text-muted-light')}>{time(m.at)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div ref={end} />
      </div>
      <form className="border-t border-border-light p-3 sm:p-4" onSubmit={(e) => { e.preventDefault(); send(); }}>
        {err && <p role="alert" className="mb-2 text-caption font-medium text-error">{err}</p>}
        <div className="flex items-end gap-2">
          <label htmlFor="msg" className="sr-only">Scrie un mesaj</label>
          <textarea id="msg" rows={1} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} placeholder="Scrie un răspuns…" className="max-h-32 min-h-11 flex-1 resize-none rounded-control border border-muted-light px-3 py-2.5 text-base placeholder:text-muted-light" />
          <Button type="submit" loading={sending} disabled={!text.trim()} aria-label="Trimite" icon={<Send size={18} aria-hidden />} />
        </div>
        <p className="mt-1 text-caption text-muted-light">Nu împărtăși date de contact sau plăți în afara platformei.</p>
      </form>
    </>
  );
}
