import { useState } from 'react';
import { Check, CheckCircle2, FileText, Handshake, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { fmtDate, fmtMoney } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Avatar, Badge, Button, Card, EmptyState, LinkButton, Modal, PageHeader, ResourceView, SelectField, Tabs, TextArea, TextField } from '@/shared/components';
import { brandApi } from '../api/client';
import type { CampaignRecord, BrandCollaboration, BrandInfluencer, CollabStatus, Platform } from '../api/types';
import { platformLabel } from './_shared';

const statusMeta: Record<CollabStatus, { label: string; tone: 'neutral' | 'pending' | 'warning' | 'success' | 'error' }> = {
  invited: { label: 'Invitat', tone: 'neutral' },
  in_progress: { label: 'În lucru', tone: 'pending' },
  in_review: { label: 'De verificat', tone: 'warning' },
  completed: { label: 'Finalizată', tone: 'success' },
  cancelled: { label: 'Anulată', tone: 'error' },
};

export default function Collaborations() {
  const r = useResource<BrandCollaboration[]>(brandApi.getCollaborations, []);
  const infRes = useResource<BrandInfluencer[]>(brandApi.getInfluencers, []);
  const cmpRes = useResource<CampaignRecord[]>(brandApi.getCampaigns, []);

  const [tab, setTab] = useState<'all' | CollabStatus>('all');
  const [detail, setDetail] = useState<BrandCollaboration | null>(null);
  const [offerOpen, setOfferOpen] = useState(false);
  const [creatorId, setCreatorId] = useState('inf-1');
  const [campaignId, setCampaignId] = useState('cmp-1');
  const [service, setService] = useState('1 × Reel 9:16 + 2 × Story cu link');
  const [platform, setPlatform] = useState<Platform>('instagram');
  const [fee, setFee] = useState('3200');
  const [deadline, setDeadline] = useState('2026-12-28');
  const [brief, setBrief] = useState('Prezentare naturală a produsului în rutina de dimineață.');
  const [busyId, setBusyId] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  const list = tab === 'all' ? r.data : r.data.filter((c) => c.status === tab);

  const approveDelivery = async (c: BrandCollaboration) => {
    setBusyId(c.id);
    const doneDeliverables = c.deliverables.map((d) => ({ ...d, done: true }));
    await brandApi.updateCollaboration(c.id, { status: 'completed', deliverables: doneDeliverables });
    r.setData((items) => items.map((x) => (x.id === c.id ? { ...x, status: 'completed', deliverables: doneDeliverables } : x)));
    setBusyId(undefined);
    toast.success(`Colaborarea cu ${c.creatorName} a fost aprobată și plata a fost eliberată!`);
  };

  const sendOffer = async () => {
    const creator = infRes.data.find((i) => i.id === creatorId) ?? infRes.data[0];
    const campaign = cmpRes.data.find((c) => c.id === campaignId) ?? cmpRes.data[0];
    if (!creator) return;
    setSubmitting(true);
    const created = await brandApi.createCollaborationOffer({
      creatorId: creator.id,
      creatorName: creator.name,
      creatorHandle: creator.handle,
      campaignId: campaign?.id ?? 'cmp-1',
      campaignName: campaign?.name ?? 'Campanie activă',
      service: service.trim() || 'Material dedicat',
      platform,
      fee: Number(fee) || creator.startingRate,
      deadline,
      brief: brief.trim(),
    });
    r.setData((items) => [created, ...items]);
    setSubmitting(false);
    setOfferOpen(false);
    toast.success(`Oferta de colaborare a fost trimisă către ${creator.name}.`);
  };

  return (
    <>
      <PageHeader
        title="Colaborări clasice"
        description="Gestionează livrabilele, termenele și aprobarea materialelor filmate direct de influenceri."
        actions={
          <>
            <LinkButton to="/brand/discover" tone="dark" variant="secondary">Descoperă creatori</LinkButton>
            <Button tone="dark" icon={<Handshake size={18} aria-hidden />} onClick={() => setOfferOpen(true)}>
              Trimite ofertă colaborare
            </Button>
          </>
        }
      />

      <div className="mb-6">
        <Tabs
          value={tab}
          onChange={(v) => setTab(v as 'all' | CollabStatus)}
          label="Filtrează colaborări"
          tabs={[
            { id: 'all', label: 'Toate', count: r.data.length },
            { id: 'in_review', label: 'De verificat', count: r.data.filter((c) => c.status === 'in_review').length },
            { id: 'in_progress', label: 'În lucru', count: r.data.filter((c) => c.status === 'in_progress').length },
            { id: 'completed', label: 'Finalizate', count: r.data.filter((c) => c.status === 'completed').length },
          ]}
        />
      </div>

      <ResourceView {...r}>
        {list.length === 0 ? (
          <EmptyState
            title="Nicio colaborare în această secțiune"
            description="Invită influenceri din Descoperire sau trimite o ofertă directă de aici."
            action={<Button onClick={() => setOfferOpen(true)}>Trimite ofertă colaborare</Button>}
          />
        ) : (
          <div className="space-y-4">
            {list.map((c) => {
              const st = statusMeta[c.status];
              const doneCount = c.deliverables.filter((d) => d.done).length;
              return (
                <Card key={c.id} className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={c.creatorName} size={44} />
                      <div>
                        <p className="text-caption font-semibold text-muted-light">{c.campaignName} · {platformLabel[c.platform]}</p>
                        <h2 className="text-h3 font-semibold">{c.creatorName} — {c.service}</h2>
                      </div>
                    </div>
                    <Badge status={st.tone} icon={false}>{st.label}</Badge>
                  </div>

                  <dl className="grid gap-3 rounded-control bg-surface-secondary p-4 text-caption sm:grid-cols-3">
                    <div><dt className="text-muted-light">Tarif agreat</dt><dd className="text-body font-bold">{fmtMoney(c.fee)}</dd></div>
                    <div><dt className="text-muted-light">Termen livrare</dt><dd className="text-body font-semibold">{fmtDate(c.deadline)}</dd></div>
                    <div><dt className="text-muted-light">Progres livrabile</dt><dd className="text-body font-semibold">{doneCount} / {c.deliverables.length} finalizate</dd></div>
                  </dl>

                  <ul className="space-y-1.5 text-body">
                    {c.deliverables.map((d) => (
                      <li key={d.label} className="flex items-center gap-2">
                        <span className={`inline-flex size-5 items-center justify-center rounded-full ${d.done ? 'bg-success-light text-success' : 'border border-border-light text-muted-light'}`}>
                          {d.done && <Check size={12} aria-hidden />}
                        </span>
                        <span className={d.done ? '' : 'text-muted-light'}>{d.label}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border-light pt-3">
                    <Button variant="secondary" size="sm" icon={<FileText size={16} aria-hidden />} onClick={() => setDetail(c)}>Vezi brief</Button>
                    <LinkButton
                      to={`/brand/messages?creator=${encodeURIComponent(c.creatorHandle.replace(/^@/, ''))}`}
                      variant="secondary"
                      size="sm"
                      icon={<MessageSquare size={16} aria-hidden />}
                    >
                      Mesaj creator
                    </LinkButton>
                    {c.status === 'in_review' && (
                      <Button size="sm" loading={busyId === c.id} icon={<CheckCircle2 size={16} aria-hidden />} onClick={() => approveDelivery(c)}>
                        Aprobă livrabilele
                      </Button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </ResourceView>

      <Modal open={!!detail} onClose={() => setDetail(null)} title={detail ? `Brief — ${detail.creatorName}` : 'Brief'} footer={<Button onClick={() => setDetail(null)}>Închide</Button>}>
        {detail && (
          <div className="space-y-3">
            <p className="text-caption text-muted-light">{detail.campaignName} · {detail.service}</p>
            <p>{detail.brief}</p>
          </div>
        )}
      </Modal>

      <Modal
        size="lg"
        open={offerOpen}
        onClose={() => setOfferOpen(false)}
        title="Trimite ofertă de colaborare clasică"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOfferOpen(false)}>Anulează</Button>
            <Button loading={submitting} disabled={!brief.trim()} onClick={sendOffer}>Trimite oferta</Button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Creator"
            value={creatorId}
            onChange={(e) => setCreatorId(e.target.value)}
            options={infRes.data.map((i) => ({ value: i.id, label: `${i.name} (${i.handle})` }))}
          />
          <SelectField
            label="Campanie"
            value={campaignId}
            onChange={(e) => setCampaignId(e.target.value)}
            options={cmpRes.data.map((c) => ({ value: c.id, label: c.name }))}
          />
          <TextField label="Serviciu / livrabil" value={service} onChange={(e) => setService(e.target.value)} />
          <SelectField
            label="Platformă"
            value={platform}
            onChange={(e) => setPlatform(e.target.value as Platform)}
            options={(['instagram', 'tiktok', 'youtube', 'facebook'] as Platform[]).map((p) => ({ value: p, label: platformLabel[p] }))}
          />
          <TextField label="Buget propus (RON)" type="number" min={300} value={fee} onChange={(e) => setFee(e.target.value)} />
          <TextField label="Termen livrare" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          <TextArea className="sm:col-span-2" label="Brief și instrucțiuni" value={brief} onChange={(e) => setBrief(e.target.value)} />
        </div>
      </Modal>
    </>
  );
}
