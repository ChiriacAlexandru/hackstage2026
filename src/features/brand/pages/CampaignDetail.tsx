import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MessageSquare, Pause, Play, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import { fmtDate, fmtMoney, fmtNum } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Avatar, Badge, Button, Card, CardHeader, EmptyState, LinkButton, PageHeader, ResourceView, Stat } from '@/shared/components';
import { brandApi } from '../api/client';
import type { BrandCampaign, CampaignStatus } from '../api/types';
import { platformLabel } from './_shared';

const statusMeta: Record<CampaignStatus, { label: string; tone: 'success' | 'warning' | 'neutral' | 'ai' }> = {
  active: { label: 'Activă', tone: 'success' },
  draft: { label: 'Draft', tone: 'neutral' },
  paused: { label: 'În pauză', tone: 'warning' },
  completed: { label: 'Finalizată', tone: 'ai' },
};

export default function CampaignDetail() {
  const { id = '' } = useParams();
  const r = useResource<BrandCampaign | null>(() => brandApi.getCampaign(id), null);
  const c = r.data;

  const toggleStatus = async () => {
    if (!c) return;
    const next: CampaignStatus = c.status === 'active' ? 'paused' : 'active';
    await brandApi.updateCampaignStatus(c.id, next);
    r.setData({ ...c, status: next });
    toast.success(next === 'active' ? 'Campania a fost activată.' : 'Campania a fost pusă pe pauză.');
  };

  return (
    <>
      <PageHeader
        title={c ? c.name : 'Detalii campanie'}
        description={c ? `${c.productName} · ${fmtDate(c.startDate)} – ${fmtDate(c.endDate)}` : 'Încărcăm datele campaniei.'}
        actions={
          <>
            <LinkButton to="/brand/campaigns" tone="dark" variant="secondary" icon={<ArrowLeft size={18} aria-hidden />}>Campanii</LinkButton>
            {c && (
              <>
                <Button tone="dark" variant="secondary" icon={c.status === 'active' ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />} onClick={toggleStatus}>
                  {c.status === 'active' ? 'Pune pe pauză' : 'Activează'}
                </Button>
                <LinkButton to={`/brand/ai-studio?campaign=${c.id}`} tone="dark" icon={<Wand2 size={18} aria-hidden />}>Generează reclamă AI</LinkButton>
              </>
            )}
          </>
        }
      />

      <ResourceView {...r}>
        {!c ? (
          <EmptyState
            title="Campania nu a fost găsită"
            description="Verifică adresa sau revino la lista de campanii."
            action={<LinkButton to="/brand/campaigns">Vezi toate campaniile</LinkButton>}
          />
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Stat label="Buget utilizat" value={fmtMoney(c.spent)} hint={`din ${fmtMoney(c.budget)}`} />
              <Stat label="Afișări" value={fmtNum(c.metrics.impressions)} hint={`CTR ${c.metrics.ctr}%`} />
              <Stat label="Click-uri" value={fmtNum(c.metrics.clicks)} />
              <Stat label="Conversii atribuite" value={fmtNum(c.metrics.conversions)} />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <Card className="space-y-4 lg:col-span-2">
                <CardHeader
                  title="Brief și livrabile"
                  action={<Badge status={statusMeta[c.status].tone} icon={false}>{statusMeta[c.status].label}</Badge>}
                />
                <p className="text-body">{c.brief}</p>
                <dl className="grid gap-3 rounded-control bg-surface-secondary p-4 sm:grid-cols-2">
                  <div><dt className="text-caption text-muted-light">Obiectiv</dt><dd className="font-semibold">{c.objective}</dd></div>
                  <div><dt className="text-caption text-muted-light">Public țintă</dt><dd className="font-semibold">{c.targetAudience}</dd></div>
                  <div className="sm:col-span-2">
                    <dt className="text-caption text-muted-light">Canale</dt>
                    <dd className="mt-1 flex flex-wrap gap-1.5">{c.channels.map((ch) => <Badge key={ch} status="neutral" icon={false}>{platformLabel[ch]}</Badge>)}</dd>
                  </div>
                </dl>
                <div>
                  <h3 className="mb-2 font-semibold">Livrabile planificate</h3>
                  <ul className="space-y-1.5 text-body text-muted-light">
                    {c.deliverables.map((d) => <li key={d}>• {d}</li>)}
                  </ul>
                </div>
              </Card>

              <Card>
                <CardHeader title="Creatori în campanie" description={`${c.creators.length} creatori asociați`} />
                {c.creators.length === 0 ? (
                  <p className="text-muted-light">Nu ai adăugat încă creatori.</p>
                ) : (
                  <ul className="divide-y divide-border-light">
                    {c.creators.map((cr) => {
                      const cleanHandle = cr.handle.replace(/^@/, '');
                      return (
                        <li key={cr.id} className="flex items-center gap-3 py-3">
                          <Avatar name={cr.name} size={40} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold">
                              <Link to={`/@${cleanHandle}`} className="hover:underline underline-offset-4">
                                {cr.name}
                              </Link>
                            </p>
                            <p className="truncate text-caption text-muted-light">{cr.role} · {fmtMoney(cr.fee)}</p>
                          </div>
                          <LinkButton
                            to={`/brand/messages?creator=${encodeURIComponent(cleanHandle)}`}
                            variant="ghost"
                            size="sm"
                            icon={<MessageSquare size={14} aria-hidden />}
                          >
                            Mesaj
                          </LinkButton>
                          <Badge status={cr.status === 'delivered' ? 'success' : cr.status === 'confirmed' ? 'ai' : 'warning'} icon={false}>
                            {cr.status === 'delivered' ? 'Livrat' : cr.status === 'confirmed' ? 'Confirmat' : 'În așteptare'}
                          </Badge>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Card>
            </div>
          </div>
        )}
      </ResourceView>
    </>
  );
}
