import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { fmtMoney } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Button, Card, CardHeader, ChipGroup, LinkButton, Notice, PageHeader, SelectField, TextArea, TextField } from '@/shared/components';
import { brandApi } from '../api/client';
import type { BrandCampaign, BrandInfluencer, BrandProduct, Platform } from '../api/types';
import { platformLabel } from './_shared';

const channelOpts: Platform[] = ['instagram', 'tiktok', 'youtube', 'facebook'];

export default function CampaignNew() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const initialCreatorId = params.get('creator');

  const prodRes = useResource<BrandProduct[]>(brandApi.getProducts, []);
  const infRes = useResource<BrandInfluencer[]>(brandApi.getInfluencers, []);

  const [name, setName] = useState('');
  const [productId, setProductId] = useState('prod-1');
  const [objective, setObjective] = useState<BrandCampaign['objective']>('Lansare produs');
  const [type, setType] = useState<BrandCampaign['type']>('hybrid');
  const [budget, setBudget] = useState('10000');
  const [startDate, setStartDate] = useState('2026-04-01');
  const [endDate, setEndDate] = useState('2026-05-15');
  const [channels, setChannels] = useState<string[]>(['Instagram', 'TikTok']);
  const [brief, setBrief] = useState('');
  const [targetAudience, setTargetAudience] = useState('Femei și bărbați 24–40 ani, urban România');
  const [deliverablesText, setDeliverablesText] = useState('2 × Reels 9:16\n3 × Story cu link produs\n2 × Reclame AI cu licență');
  const [selectedCreatorIds, setSelectedCreatorIds] = useState<string[]>(initialCreatorId ? [initialCreatorId] : ['inf-1']);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const toggleCreator = (id: string) => {
    setSelectedCreatorIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const onSubmit = async (e: FormEvent, status: 'active' | 'draft') => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (name.trim().length < 3) errs.name = 'Introdu un nume de campanie (minim 3 caractere).';
    if (Number(budget) < 500) errs.budget = 'Bugetul minim este 500 RON.';
    if (channels.length === 0) errs.channels = 'Alege cel puțin un canal.';
    if (brief.trim().length < 15) errs.brief = 'Descrie brief-ul campaniei (minim 15 caractere).';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const product = prodRes.data.find((p) => p.id === productId);
    const mappedChannels = channelOpts.filter((p) => channels.includes(platformLabel[p]));
    const creators = infRes.data
      .filter((c) => selectedCreatorIds.includes(c.id))
      .map((c) => ({
        id: c.id,
        name: c.name,
        handle: c.handle,
        role: (type === 'ai_ads' && c.aiLicensingAvailable ? 'Licență AI' : 'Colaborare clasică') as 'Licență AI' | 'Colaborare clasică',
        status: 'pending' as const,
        fee: c.startingRate,
      }));

    setSaving(true);
    const created = await brandApi.createCampaign({
      name: name.trim(),
      productId,
      productName: product?.name ?? 'Produs selectat',
      objective,
      type,
      status,
      budget: Number(budget),
      startDate,
      endDate,
      channels: mappedChannels,
      brief: brief.trim(),
      targetAudience: targetAudience.trim(),
      deliverables: deliverablesText.split('\n').map((s) => s.trim()).filter(Boolean),
      creators,
    });
    setSaving(false);
    toast.success(status === 'active' ? `Campania „${created.name}” a fost lansată!` : `Draft-ul „${created.name}” a fost salvat.`);
    nav(`/brand/campaigns/${created.id}`);
  };

  return (
    <>
      <PageHeader
        title="Creare campanie"
        description="Definește produsul, bugetul, brief-ul și creatorii invitați."
        actions={<LinkButton to="/brand/campaigns" tone="dark" variant="secondary" icon={<ArrowLeft size={18} aria-hidden />}>Înapoi la campanii</LinkButton>}
      />

      <form className="grid gap-6 xl:grid-cols-3" onSubmit={(e) => onSubmit(e, 'active')} noValidate>
        <div className="space-y-6 xl:col-span-2">
          <Card>
            <CardHeader title="Detalii de bază" />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField className="sm:col-span-2" label="Nume campanie" required placeholder="ex. Lansare Fluid SPF 50 de vară" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
              <SelectField label="Produs promovat" value={productId} onChange={(e) => setProductId(e.target.value)} options={prodRes.data.map((p) => ({ value: p.id, label: p.name }))} />
              <SelectField
                label="Obiectiv"
                value={objective}
                onChange={(e) => setObjective(e.target.value as BrandCampaign['objective'])}
                options={['Lansare produs', 'Awareness', 'Conversii', 'Retargeting'].map((o) => ({ value: o, label: o }))}
              />
              <SelectField
                label="Tip campanie"
                value={type}
                onChange={(e) => setType(e.target.value as BrandCampaign['type'])}
                options={[
                  { value: 'hybrid', label: 'Hibrid (Colaborări + Reclame AI)' },
                  { value: 'ai_ads', label: 'Doar reclame AI (pe bază de licențe)' },
                  { value: 'classic', label: 'Doar colaborări clasice' },
                ]}
              />
              <TextField label="Buget total (RON)" type="number" min={500} required value={budget} onChange={(e) => setBudget(e.target.value)} error={errors.budget} />
              <TextField label="Data de început" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              <TextField label="Data de final" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </Card>

          <Card>
            <CardHeader title="Brief, canale și livrabile" />
            <div className="space-y-4">
              <ChipGroup legend="Canale de distribuție" options={channelOpts.map((p) => platformLabel[p])} value={channels} onChange={setChannels} />
              {errors.channels && <p role="alert" className="text-caption font-medium text-error">{errors.channels}</p>}
              <TextArea label="Brief pentru creatori" required placeholder="Explică mesajul cheie, tonul, ce vrei să evidențieze și ce trebuie evitat…" value={brief} onChange={(e) => setBrief(e.target.value)} error={errors.brief} />
              <TextField label="Public țintă" value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} />
              <TextArea label="Livrabile așteptate (câte unul pe linie)" value={deliverablesText} onChange={(e) => setDeliverablesText(e.target.value)} />
            </div>
          </Card>

          <Card>
            <CardHeader title="Creatori invitați" description="Selectează creatorii pe care vrei să îi incluzi în această campanie." />
            <div className="grid gap-3 sm:grid-cols-2">
              {infRes.data.map((c) => {
                const picked = selectedCreatorIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={picked}
                    onClick={() => toggleCreator(c.id)}
                    className={`flex min-h-14 items-center justify-between gap-3 rounded-control border p-3 text-left transition-ui ${picked ? 'border-on-light bg-primary-light' : 'border-border-light hover:bg-surface-secondary'}`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{c.name}</p>
                      <p className="truncate text-caption text-muted-light">{c.handle} · de la {fmtMoney(c.startingRate)}</p>
                    </div>
                    {picked && <Check size={18} className="shrink-0" aria-hidden />}
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        <aside className="space-y-4">
          <Card className="sticky top-24 space-y-4">
            <CardHeader title="Rezumat campanie" />
            <dl className="space-y-2 text-body">
              <div className="flex justify-between gap-2"><dt className="text-muted-light">Buget planificat</dt><dd className="font-bold">{fmtMoney(Number(budget) || 0)}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-muted-light">Canale</dt><dd className="font-semibold">{channels.length}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-muted-light">Creatori selectați</dt><dd className="font-semibold">{selectedCreatorIds.length}</dd></div>
            </dl>
            <Notice tone="info">
              <span className="inline-flex items-start gap-2">
                <Sparkles size={16} className="mt-0.5 shrink-0" aria-hidden />
                Nu se debitează fonduri acum. Plata se face separat la confirmarea fiecărei colaborări sau licențe.
              </span>
            </Notice>
            <div className="flex flex-col gap-2 pt-2">
              <Button type="submit" loading={saving} icon={<Check size={18} aria-hidden />}>Lansează campania</Button>
              <Button type="button" variant="secondary" disabled={saving} onClick={(e) => onSubmit(e, 'draft')}>Salvează ca draft</Button>
            </div>
          </Card>
        </aside>
      </form>
    </>
  );
}
