import { useState } from 'react';
import { CheckCircle2, Clock, Image as ImageIcon, Mic, PlayCircle, Rocket, Wand2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { fmtDate } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { AiLabel, Badge, Button, Card, EmptyState, LinkButton, Notice, PageHeader, ResourceView, Tabs } from '@/shared/components';
import { brandApi } from '../api/client';
import type { BrandCreative, CreativeStatus } from '../api/types';

const statusMeta: Record<CreativeStatus, { label: string; tone: 'warning' | 'success' | 'ai' | 'error' }> = {
  pending_approval: { label: 'Așteaptă aprobarea creatorului', tone: 'warning' },
  approved: { label: 'Aprobată — gata de publicare', tone: 'success' },
  published: { label: 'Publicată', tone: 'ai' },
  rejected: { label: 'Respinsă de creator', tone: 'error' },
};

export default function Creatives() {
  const r = useResource<BrandCreative[]>(brandApi.getCreatives, []);
  const [tab, setTab] = useState<'all' | CreativeStatus>('all');
  const [busyId, setBusyId] = useState<string>();

  const list = tab === 'all' ? r.data : r.data.filter((c) => c.status === tab);

  const publish = async (c: BrandCreative) => {
    setBusyId(c.id);
    await brandApi.publishCreative(c.id);
    r.setData((items) => items.map((x) => (x.id === c.id ? { ...x, status: 'published' } : x)));
    setBusyId(undefined);
    toast.success(`Reclama pentru ${c.productName} a fost marcată ca publicată!`);
  };

  return (
    <>
      <PageHeader
        title="Reclame generate"
        description="Urmărește aprobările creatorilor și publică materialele aprobate. Reclamele neaprobate nu pot fi exportate sau publicate."
        actions={<LinkButton to="/brand/ai-studio" tone="dark" icon={<Wand2 size={18} aria-hidden />}>Deschide AI Studio</LinkButton>}
      />

      <div className="mb-6">
        <Tabs
          value={tab}
          onChange={(v) => setTab(v as 'all' | CreativeStatus)}
          label="Filtrează reclame"
          tabs={[
            { id: 'all', label: 'Toate', count: r.data.length },
            { id: 'pending_approval', label: 'În aprobare', count: r.data.filter((c) => c.status === 'pending_approval').length },
            { id: 'approved', label: 'Aprobate', count: r.data.filter((c) => c.status === 'approved').length },
            { id: 'published', label: 'Publicate', count: r.data.filter((c) => c.status === 'published').length },
            { id: 'rejected', label: 'Respinse', count: r.data.filter((c) => c.status === 'rejected').length },
          ]}
        />
      </div>

      <ResourceView {...r}>
        {list.length === 0 ? (
          <EmptyState
            title="Nicio reclamă în această categorie"
            description="Generează prima reclamă AI din AI Studio folosind o licență activă."
            action={<LinkButton to="/brand/ai-studio">Deschide AI Studio</LinkButton>}
          />
        ) : (
          <div className="space-y-6">
            {list.map((c) => {
              const st = statusMeta[c.status];
              return (
                <Card key={c.id} className="grid gap-6 md:grid-cols-[220px_1fr]">
                  <figure className="relative flex aspect-[4/5] w-full flex-col items-center justify-center overflow-hidden rounded-card bg-background text-on-dark">
                    <div className="absolute left-3 top-3"><AiLabel /></div>
                    {c.duration !== '—' ? <PlayCircle size={40} strokeWidth={1.5} aria-hidden /> : <ImageIcon size={36} strokeWidth={1.5} aria-hidden />}
                    <span className="mt-2 px-3 text-center text-caption text-muted-dark">{c.format}{c.duration !== '—' && ` · ${c.duration}`}</span>
                    <figcaption className="absolute inset-x-0 bottom-0 bg-background-secondary px-3 py-2 text-center text-caption font-semibold">
                      {c.status === 'pending_approval' ? 'Blocat până la aprobare' : c.status === 'rejected' ? 'Necesită revizuire' : 'Gata de difuzare'}
                    </figcaption>
                  </figure>

                  <div className="flex min-w-0 flex-col gap-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-caption font-semibold text-muted-light">{c.campaignName} · {c.creatorName} ({c.creatorHandle})</p>
                        <h2 className="text-h3 font-semibold">{c.productName}</h2>
                      </div>
                      <Badge status={st.tone} icon={false}>
                        {c.status === 'pending_approval' && <Clock size={14} aria-hidden />}
                        {c.status === 'approved' && <CheckCircle2 size={14} aria-hidden />}
                        {c.status === 'rejected' && <XCircle size={14} aria-hidden />}
                        {st.label}
                      </Badge>
                    </div>

                    <dl className="grid gap-3 text-caption sm:grid-cols-3">
                      <div><dt className="text-muted-light">Canal</dt><dd className="font-semibold">{c.channel}</dd></div>
                      <div>
                        <dt className="text-muted-light">Elemente licențiate</dt>
                        <dd className="flex flex-wrap gap-2 font-semibold">
                          {c.usesImage && <span className="inline-flex items-center gap-1"><ImageIcon size={14} aria-hidden />Imagine</span>}
                          {c.usesVoice && <span className="inline-flex items-center gap-1"><Mic size={14} aria-hidden />Voce</span>}
                        </dd>
                      </div>
                      <div><dt className="text-muted-light">Creată / Cost</dt><dd className="font-semibold">{fmtDate(c.createdAt)} · {c.creditsUsed} cr.</dd></div>
                    </dl>

                    {c.script !== '—' && (
                      <blockquote className="rounded-control border-l-4 border-primary bg-surface-secondary p-3 text-body">„{c.script}”</blockquote>
                    )}
                    <p className="text-body text-muted-light">{c.caption}</p>

                    {c.rejectionReason && (
                      <Notice tone="error"><strong>Motiv respingere creator:</strong> {c.rejectionReason}</Notice>
                    )}

                    <div className="mt-auto flex flex-wrap justify-end gap-2 border-t border-border-light pt-3">
                      {c.status === 'approved' && (
                        <Button loading={busyId === c.id} icon={<Rocket size={18} aria-hidden />} onClick={() => publish(c)}>
                          Publică reclama
                        </Button>
                      )}
                      {c.status === 'rejected' && (
                        <LinkButton to={`/brand/ai-studio?campaign=${c.campaignId}`} variant="secondary" icon={<Wand2 size={16} aria-hidden />}>
                          Refă în AI Studio
                        </LinkButton>
                      )}
                      {c.status === 'pending_approval' && (
                        <span className="inline-flex min-h-10 items-center text-caption text-muted-light">
                          Publicarea se deblochează automat după aprobarea creatorului.
                        </span>
                      )}
                    </div>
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
