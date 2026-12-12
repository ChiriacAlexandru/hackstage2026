import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FilePlus2, Image as ImageIcon, Mic, RefreshCw, ShieldAlert, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import { fmtDate, fmtMoney } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Avatar, Badge, Button, Card, Checkbox, ChipGroup, EmptyState, LinkButton, Modal, Notice, PageHeader, ResourceView, SelectField, TextField } from '@/shared/components';
import { brandApi } from '../api/client';
import type { BrandInfluencer, BrandLicense, BrandProduct, LicenseStatus } from '../api/types';

const statusMeta: Record<LicenseStatus, { label: string; tone: 'success' | 'warning' | 'neutral' | 'error' }> = {
  active: { label: 'Activă', tone: 'success' },
  expiring_soon: { label: 'Expiră curând', tone: 'warning' },
  pending_consent: { label: 'Așteaptă consimțământ creator', tone: 'warning' },
  expired: { label: 'Expirată', tone: 'neutral' },
  revoked: { label: 'Revocată', tone: 'error' },
};

const CHANNEL_OPTS = ['Instagram Reels', 'TikTok', 'Meta Ads', 'YouTube Shorts', 'Display web'];

export default function Licenses() {
  const [params, setParams] = useSearchParams();
  const r = useResource<BrandLicense[]>(brandApi.getLicenses, []);
  const infRes = useResource<BrandInfluencer[]>(brandApi.getInfluencers, []);
  const prodRes = useResource<BrandProduct[]>(brandApi.getProducts, []);

  const [renewTarget, setRenewTarget] = useState<BrandLicense | null>(null);
  const [requestOpen, setRequestOpen] = useState(false);
  const [creatorId, setCreatorId] = useState('inf-1');
  const [productName, setProductName] = useState('Ser Vitamina C 15% + Acid Ferulic');
  const [usesImage, setUsesImage] = useState(true);
  const [usesVoice, setUsesVoice] = useState(true);
  const [channels, setChannels] = useState<string[]>(['Instagram Reels', 'TikTok']);
  const [territory, setTerritory] = useState('România');
  const [startDate, setStartDate] = useState('2026-12-10');
  const [endDate, setEndDate] = useState('2027-02-10');
  const [fee, setFee] = useState('3200');
  const [busy, setBusy] = useState(false);

  const aiCreators = infRes.data.filter((c) => c.aiLicensingAvailable);

  useEffect(() => {
    const reqParam = params.get('request');
    if (!reqParam || infRes.status !== 'success') return;
    const match = aiCreators.find(
      (c) => c.id === reqParam || c.handle.replace(/^@/, '').toLowerCase() === reqParam.replace(/^@/, '').toLowerCase(),
    );
    if (match) setCreatorId(match.id);
    setRequestOpen(true);
    setParams({}, { replace: true });
  }, [params, infRes.status]); // eslint-disable-line react-hooks/exhaustive-deps

  const confirmRenew = async () => {
    if (!renewTarget) return;
    setBusy(true);
    await brandApi.renewLicense(renewTarget.id);
    r.setData((items) => items.map((l) => (l.id === renewTarget.id ? { ...l, status: 'pending_consent' } : l)));
    setBusy(false);
    setRenewTarget(null);
    toast.success(`Cererea de prelungire a fost trimisă către ${renewTarget.creatorName}.`);
  };

  const submitRequest = async () => {
    const creator = aiCreators.find((c) => c.id === creatorId) ?? aiCreators[0];
    if (!creator) return;
    setBusy(true);
    const created = await brandApi.requestLicense({
      creatorId: creator.id,
      creatorName: creator.name,
      creatorHandle: creator.handle,
      productName,
      usesImage,
      usesVoice: usesVoice && creator.usesVoice,
      channels: channels.length ? channels : ['Instagram Reels'],
      territory: territory.trim() || 'România',
      startDate,
      endDate,
      fee: Number(fee) || 2500,
    });
    r.setData((items) => [created, ...items]);
    setBusy(false);
    setRequestOpen(false);
    toast.success(`Solicitarea de licență a fost trimisă către ${creator.name}.`);
  };

  const selectedCreator = aiCreators.find((c) => c.id === creatorId) ?? aiCreators[0];

  return (
    <>
      <PageHeader
        title="Licențe achiziționate"
        description="Drepturile de utilizare a imaginii și vocii creatorilor pentru generarea de reclame AI, împreună cu restricțiile agreate."
        actions={
          <>
            <LinkButton to="/brand/discover" tone="dark" variant="secondary">Găsește creatori cu AI</LinkButton>
            <Button tone="dark" icon={<FilePlus2 size={18} aria-hidden />} onClick={() => setRequestOpen(true)}>
              Solicită licență AI
            </Button>
          </>
        }
      />

      <ResourceView {...r}>
        {r.data.length === 0 ? (
          <EmptyState
            title="Nu ai licențe AI achiziționate"
            description="Alege un creator cu licențiere activă pentru a solicita drepturi de utilizare imagine sau voce."
            action={<Button onClick={() => setRequestOpen(true)}>Solicită prima licență</Button>}
          />
        ) : (
          <div className="space-y-4">
            {r.data.map((l) => {
              const st = statusMeta[l.status];
              return (
                <Card key={l.id} className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={l.creatorName} size={44} />
                      <div>
                        <h2 className="text-h3 font-semibold">{l.creatorName} <span className="text-caption font-normal text-muted-light">{l.creatorHandle}</span></h2>
                        <p className="text-caption text-muted-light">Produs: {l.productName}</p>
                      </div>
                    </div>
                    <Badge status={st.tone} icon={false}>{st.label}</Badge>
                  </div>

                  <dl className="grid gap-3 rounded-control bg-surface-secondary p-4 text-caption sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <dt className="text-muted-light">Drepturi incluse</dt>
                      <dd className="mt-0.5 flex flex-wrap gap-2 font-semibold">
                        {l.usesImage && <span className="inline-flex items-center gap-1"><ImageIcon size={14} aria-hidden />Imagine</span>}
                        {l.usesVoice && <span className="inline-flex items-center gap-1"><Mic size={14} aria-hidden />Voce</span>}
                      </dd>
                    </div>
                    <div><dt className="text-muted-light">Valabilitate</dt><dd className="font-semibold">{fmtDate(l.startDate)} – {fmtDate(l.endDate)}</dd></div>
                    <div><dt className="text-muted-light">Teritoriu & Canale</dt><dd className="font-semibold">{l.territory} · {l.channels.join(', ')}</dd></div>
                    <div><dt className="text-muted-light">Taxă / Cotă reclame</dt><dd className="font-semibold">{fmtMoney(l.fee)} · {l.adsGenerated}/{l.maxAds} reclame</dd></div>
                  </dl>

                  <Notice tone="info">
                    <span className="inline-flex items-start gap-2">
                      <ShieldAlert size={16} className="mt-0.5 shrink-0" aria-hidden />
                      <span><strong>Condiții și restricții:</strong> {l.restrictions.join(' · ')}</span>
                    </span>
                  </Notice>

                  <div className="flex flex-wrap justify-end gap-2 border-t border-border-light pt-3">
                    {(l.status === 'expiring_soon' || l.status === 'expired') && (
                      <Button variant="secondary" size="sm" icon={<RefreshCw size={16} aria-hidden />} onClick={() => setRenewTarget(l)}>
                        Solicită prelungire
                      </Button>
                    )}
                    {(l.status === 'active' || l.status === 'expiring_soon') && (
                      <LinkButton to={`/brand/ai-studio?creator=${l.creatorId}`} size="sm" icon={<Wand2 size={16} aria-hidden />}>
                        Generează reclamă AI
                      </LinkButton>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </ResourceView>

      <Modal
        open={!!renewTarget}
        onClose={() => setRenewTarget(null)}
        title="Solicită prelungirea licenței"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRenewTarget(null)}>Anulează</Button>
            <Button loading={busy} onClick={confirmRenew}>Trimite cererea de prelungire</Button>
          </>
        }
      >
        {renewTarget && (
          <p>
            Vei trimite o cerere de prelungire pentru licența cu <strong>{renewTarget.creatorName}</strong> (produs: {renewTarget.productName}, tarif estimat {fmtMoney(renewTarget.fee)}).
            Prelungirea devine activă doar după noul consimțământ explicit al creatorului.
          </p>
        )}
      </Modal>

      <Modal
        size="lg"
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        title="Solicită licență AI nouă"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRequestOpen(false)}>Anulează</Button>
            <Button loading={busy} disabled={!selectedCreator || (!usesImage && !usesVoice)} onClick={submitRequest}>
              Trimite cererea de licență
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Creator cu AI activat"
              value={creatorId}
              onChange={(e) => setCreatorId(e.target.value)}
              options={aiCreators.map((c) => ({ value: c.id, label: `${c.name} (${c.handle})` }))}
            />
            <SelectField
              label="Produs promovat"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              options={prodRes.data.map((p) => ({ value: p.name, label: p.name }))}
            />
            <TextField label="Data de început" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            <TextField label="Data de expirare" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            <TextField label="Teritoriu" value={territory} onChange={(e) => setTerritory(e.target.value)} />
            <TextField label="Taxă licență propusă (RON)" type="number" min={500} value={fee} onChange={(e) => setFee(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Checkbox label="Include licență imagine AI" checked={usesImage} onChange={(e) => setUsesImage(e.target.checked)} />
            <Checkbox
              label={selectedCreator?.usesVoice ? 'Include licență voce AI' : 'Creatorul nu oferă licență de voce'}
              checked={usesVoice && Boolean(selectedCreator?.usesVoice)}
              disabled={!selectedCreator?.usesVoice}
              onChange={(e) => setUsesVoice(e.target.checked)}
            />
          </div>
          <ChipGroup legend="Canale permise" options={CHANNEL_OPTS} value={channels} onChange={setChannels} />
        </div>
      </Modal>
    </>
  );
}
