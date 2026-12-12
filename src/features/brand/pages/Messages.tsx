import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Coins, MessageSquarePlus, Send } from 'lucide-react';
import { toast } from 'sonner';
import { MESSAGE_COST_CREDITS } from '@/config/app';
import { useDemoStore } from '@/core/demoStore';
import { useResource } from '@/shared/hooks/useResource';
import { Avatar, Button, EmptyState, ErrorState, LinkButton, LoadingState, Modal, PageHeader, ResourceView, SelectField, TextArea, TextField, cn } from '@/shared/components';
import { brandApi } from '../api/client';
import type { BrandConversation, BrandInfluencer, BrandMessage } from '../api/types';

const fmtTime = (iso: string) =>
  new Intl.DateTimeFormat('ro-RO', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }).format(new Date(iso));

export default function Messages() {
  const [params, setParams] = useSearchParams();
  const requestedCreator = params.get('creator');
  const store = useDemoStore();

  const r = useResource<BrandConversation[]>(brandApi.getConversations, []);
  const infRes = useResource<BrandInfluencer[]>(brandApi.getInfluencers, []);

  const [active, setActive] = useState<string>();
  const [newOpen, setNewOpen] = useState(false);
  const [targetHandle, setTargetHandle] = useState('@ana.demo');
  const [topic, setTopic] = useState('');
  const [initialText, setInitialText] = useState('');
  const [creating, setCreating] = useState(false);

  const conv = r.data.find((c) => c.id === active);

  const open = (id: string) => {
    setActive(id);
    r.setData((list) => list.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
    void brandApi.markConversationRead(id);
  };

  useEffect(() => {
    if (r.status !== 'success') return;
    if (requestedCreator) {
      const normalized = requestedCreator.startsWith('@') ? requestedCreator.toLowerCase() : `@${requestedCreator.toLowerCase()}`;
      const match = r.data.find((c) => c.creatorHandle.toLowerCase() === normalized || c.creatorId === requestedCreator);
      if (match) {
        open(match.id);
      } else {
        setTargetHandle(normalized);
        setTopic(`Propunere colaborare — ${store.company.name}`);
        setNewOpen(true);
      }
      setParams({}, { replace: true });
      return;
    }
    if (!active && r.data.length && window.matchMedia('(min-width: 768px)').matches) {
      open(r.data[0].id);
    }
  }, [r.status, r.data.length, requestedCreator]); // eslint-disable-line react-hooks/exhaustive-deps

  const startConversation = async () => {
    if (!initialText.trim()) return;
    setCreating(true);
    try {
      const { conversation, created } = await brandApi.startOrOpenConversation({
        creatorHandle: targetHandle,
        topic: topic.trim() || undefined,
        initialMessage: initialText.trim(),
      });
      await r.reload();
      setActive(conversation.id);
      setNewOpen(false);
      setInitialText('');
      setTopic('');
      toast.success(created ? `Conversație inițiată (${conversation.creditsPaid} credite).` : 'Mesajul a fost trimis.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Nu am putut iniția conversația.');
    } finally {
      setCreating(false);
    }
  };

  const selectedInfluencer = infRes.data.find((i) => i.handle.toLowerCase() === targetHandle.toLowerCase());
  const existingForTarget = r.data.find((c) => c.creatorHandle.toLowerCase() === targetHandle.toLowerCase());
  const costCredits = existingForTarget ? 0 : (selectedInfluencer?.messageCostCredits ?? MESSAGE_COST_CREDITS);

  return (
    <>
      <PageHeader
        title="Mesagerie"
        description="Discută direct cu influencerii. Inițierea unei conversații noi consumă credite o singură dată; mesajele ulterioare sunt gratuite."
        actions={
          <>
            <LinkButton to="/brand/credits" tone="dark" variant="secondary" icon={<Coins size={18} aria-hidden />}>
              Sold: {store.creditsData.balance} cr.
            </LinkButton>
            <Button tone="dark" icon={<MessageSquarePlus size={18} aria-hidden />} onClick={() => setNewOpen(true)}>
              Conversație nouă
            </Button>
          </>
        }
      />

      <ResourceView {...r}>
        {r.data.length === 0 ? (
          <EmptyState
            title="Nicio conversație activă"
            description="Alege un creator din Descoperire sau Recomandări AI pentru a începe o discuție."
            action={<Button onClick={() => setNewOpen(true)}>Inițiază o conversație</Button>}
          />
        ) : (
          <div className="on-light grid h-[calc(100dvh-220px)] min-h-[480px] overflow-hidden rounded-card border border-border-light bg-surface text-on-light md:grid-cols-[320px_1fr]">
            <ul className={cn('overflow-y-auto border-r border-border-light', active && 'hidden md:block')} aria-label="Conversații">
              {r.data.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => open(c.id)}
                    aria-current={c.id === active || undefined}
                    className={cn(
                      'flex w-full items-start gap-3 border-b border-border-light p-4 text-left transition-ui hover:bg-surface-secondary',
                      c.id === active && 'bg-primary-light hover:bg-primary-light',
                    )}
                  >
                    <Avatar name={c.creatorName} size={40} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate font-semibold">{c.creatorName}</span>
                        <span className="shrink-0 text-caption">{fmtTime(c.updatedAt)}</span>
                      </span>
                      <span className="block truncate text-caption text-muted-light">{c.topic}</span>
                      <span className={cn('block truncate text-caption', c.unread ? 'font-semibold' : '')}>{c.lastMessage}</span>
                    </span>
                    {c.unread > 0 && (
                      <span className="mt-1 rounded-pill bg-on-light px-2 text-caption font-semibold text-on-dark">
                        {c.unread}<span className="sr-only"> necitite</span>
                      </span>
                    )}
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

      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="Inițiază conversație cu un creator"
        footer={
          <>
            <Button variant="secondary" onClick={() => setNewOpen(false)}>Anulează</Button>
            <Button loading={creating} disabled={!initialText.trim()} onClick={startConversation}>
              {costCredits > 0 ? `Trimite (${costCredits} cr.)` : 'Trimite mesaj (gratuit)'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <SelectField
            label="Creator destinatar"
            value={targetHandle}
            onChange={(e) => setTargetHandle(e.target.value)}
            options={infRes.data.map((i) => ({ value: i.handle, label: `${i.name} (${i.handle})` }))}
          />
          <TextField
            label="Subiect / campanie"
            placeholder="ex. Colaborare Ser Vitamina C"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
          <TextArea
            label="Primul mesaj"
            required
            placeholder="Prezintă pe scurt produsul, livrabilele și bugetul orientativ…"
            value={initialText}
            onChange={(e) => setInitialText(e.target.value)}
          />
          <div className="rounded-control bg-surface-secondary p-3 text-caption">
            <strong>Cost inițiere:</strong> {costCredits > 0 ? `${costCredits} credite` : '0 credite (conversație deja activă)'} ·{' '}
            <strong>Sold disponibil:</strong> {store.creditsData.balance} credite
          </div>
        </div>
      </Modal>
    </>
  );
}

function Thread({ conv, onBack }: { conv: BrandConversation; onBack: () => void }) {
  const r = useResource<BrandMessage[]>(() => brandApi.getMessages(conv.id), []);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [r.data]);

  const send = async () => {
    if (!text.trim()) return;
    setSending(true);
    try {
      const m = await brandApi.sendMessage(conv.id, text.trim());
      r.setData((l) => [...l, m]);
      setText('');
    } catch {
      toast.error('Mesajul nu a putut fi trimis. Încearcă din nou.');
    }
    setSending(false);
  };

  return (
    <>
      <div className="flex items-center gap-3 border-b border-border-light p-3 sm:p-4">
        <button onClick={onBack} className="inline-flex size-11 items-center justify-center rounded-control hover:bg-surface-secondary md:hidden" aria-label="Înapoi la conversații">
          <ArrowLeft size={20} aria-hidden />
        </button>
        <Avatar name={conv.creatorName} size={36} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-semibold">{conv.creatorName} <span className="text-caption font-normal text-muted-light">{conv.creatorHandle}</span></h2>
          <p className="truncate text-caption text-muted-light">{conv.topic}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 bg-surface-secondary px-4 py-2 text-caption">
        <Coins size={16} aria-hidden />
        Conversație activată ({conv.creditsPaid} credite plătite la inițiere). Răspunsurile în acest fir sunt gratuite.
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4" aria-live="polite">
        {r.status === 'loading' ? <LoadingState rows={2} /> : r.status === 'error' ? <ErrorState onRetry={r.reload} /> : r.data.length === 0 ? (
          <p className="text-center text-muted-light">Niciun mesaj încă.</p>
        ) : (
          <ul className="space-y-3">
            {r.data.map((m) => (
              <li key={m.id} className={cn('flex', m.from === 'brand' ? 'justify-end' : 'justify-start')}>
                <div className={cn('max-w-[80%] rounded-card px-4 py-2.5', m.from === 'brand' ? 'rounded-br-sm bg-on-light text-on-dark' : 'rounded-bl-sm border border-border-light bg-surface-secondary')}>
                  <p>{m.text}</p>
                  <p className={cn('mt-1 text-right text-caption', m.from === 'brand' ? 'text-muted-dark' : 'text-muted-light')}>{fmtTime(m.at)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div ref={end} />
      </div>

      <form className="border-t border-border-light p-3 sm:p-4" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <div className="flex items-end gap-2">
          <label htmlFor="brand-msg" className="sr-only">Scrie un mesaj</label>
          <textarea
            id="brand-msg"
            rows={1}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Scrie un mesaj către creator…"
            className="max-h-32 min-h-11 flex-1 resize-none rounded-control border border-muted-light px-3 py-2.5 text-base placeholder:text-muted-light"
          />
          <Button type="submit" loading={sending} disabled={!text.trim()} aria-label="Trimite" icon={<Send size={18} aria-hidden />} />
        </div>
        <p className="mt-1 text-caption text-muted-light">Păstrează comunicarea și plățile în platformă pentru protecția licențelor.</p>
      </form>
    </>
  );
}
