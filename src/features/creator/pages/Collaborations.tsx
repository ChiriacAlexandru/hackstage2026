import { useState } from 'react';
import { CalendarClock, CheckCircle2, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { fmtDate, fmtMoney } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Badge, Button, Card, EmptyState, LinkButton, PageHeader, ResourceView, cn, type Status } from '@/shared/components';
import { creatorApi } from '../api/client';
import type { Collaboration } from '../api/types';
import { typeLabel, typeStatus } from './_shared';

const stages: Array<[Collaboration['stage'], string]> = [['brief', 'Brief'], ['production', 'Producție'], ['review', 'Revizuire brand'], ['published', 'Publicat'], ['paid', 'Plătit']];
const stageStatus: Record<Collaboration['stage'], Status> = { brief: 'pending', production: 'warning', review: 'warning', published: 'success', paid: 'success' };

export default function Collaborations() {
  const r = useResource<Collaboration[]>(creatorApi.getCollaborations, []);
  const [busyId, setBusyId] = useState<string>();

  const submitForReview = async (c: Collaboration) => {
    setBusyId(c.id);
    await creatorApi.submitCollaborationForReview(c.id);
    r.setData((items) =>
      items.map((x) => (x.id === c.id ? { ...x, stage: 'review', progress: 85 } : x)),
    );
    setBusyId(undefined);
    toast.success(`Livrabilul pentru ${c.brand} a fost trimis spre aprobare.`);
  };

  return (
    <>
      <PageHeader title="Colaborări active" description="Proiectele în desfășurare, cu etape și termene. Plata se eliberează din escrow după publicare." />
      <ResourceView {...r}>
        {r.data.length === 0 ? <EmptyState title="Nicio colaborare activă" description="Când accepți o cerere, colaborarea apare aici." action={<LinkButton to="/creator/requests">Vezi cererile</LinkButton>} /> : (
          <div className="grid gap-4 lg:grid-cols-2">
            {r.data.map((c) => {
              const idx = stages.findIndex(([s]) => s === c.stage);
              return (
                <Card key={c.id} className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div><p className="text-caption font-semibold text-muted-light">{c.brand}</p><h2 className="text-h3 font-semibold">{c.title}</h2></div>
                    <Badge status={typeStatus[c.type]}>{typeLabel[c.type]}</Badge>
                  </div>
                  <ol className="flex gap-1" aria-label={`Etapa curentă: ${stages[idx][1]}`}>
                    {stages.map(([s, l], i) => <li key={s} className="flex-1"><span className={cn('block h-1.5 rounded-pill', i <= idx ? 'bg-on-light' : 'bg-border-light')} aria-hidden /><span className={cn('mt-1 hidden text-caption sm:block', i === idx ? 'font-semibold' : 'text-muted-light')}>{l}</span></li>)}
                  </ol>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-body">
                    <Badge status={stageStatus[c.stage]}>{stages[idx][1]}</Badge>
                    <span className="inline-flex items-center gap-1.5"><CalendarClock size={18} aria-hidden />Termen {fmtDate(c.dueDate)}</span>
                    <span className="font-bold">{fmtMoney(c.amount)}</span>
                  </div>
                  <div className="mt-auto flex flex-wrap gap-2">
                    <LinkButton
                      to={`/creator/messages?brand=${encodeURIComponent(c.brand)}`}
                      variant="secondary"
                      size="sm"
                      icon={<MessageSquare size={16} aria-hidden />}
                    >
                      Mesaj către brand
                    </LinkButton>
                    {(c.stage === 'brief' || c.stage === 'production') && (
                      <Button
                        size="sm"
                        loading={busyId === c.id}
                        icon={<CheckCircle2 size={16} aria-hidden />}
                        onClick={() => submitForReview(c)}
                      >
                        Trimite livrabil la revizie
                      </Button>
                    )}
                    {c.type === 'ai_ad' && <LinkButton to="/creator/approvals" variant="ghost" size="sm">Reclame de aprobat</LinkButton>}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </ResourceView>
    </>
  );
}
