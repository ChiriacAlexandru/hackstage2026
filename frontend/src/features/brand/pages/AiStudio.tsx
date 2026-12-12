import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Coins, Image as ImageIcon, Mic, Pause, Play, ShieldCheck, Sparkles, Volume2, VolumeX, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import { useResource } from '@/shared/hooks/useResource';
import { AiLabel, Avatar, Badge, Button, Card, CardHeader, Checkbox, Modal, Notice, PageHeader, SelectField, TextArea, TextField } from '@/shared/components';
import { brandApi } from '../api/client';
import type { CampaignRecord, BrandCreative, BrandLicense, BrandProduct } from '../api/types';

const formatOptions: Array<{ value: BrandCreative['format']; label: string; isVideo: boolean; credits: number; duration: string }> = [
  { value: 'Video 9:16 (Reels / TikTok)', label: 'Video 9:16 (Reels / TikTok) — 15 credite', isVideo: true, credits: 15, duration: '0:24' },
  { value: 'Video 4:5 (Feed)', label: 'Video 4:5 (Feed) — 15 credite', isVideo: true, credits: 15, duration: '0:20' },
  { value: 'Imagine 1:1 (Feed)', label: 'Imagine 1:1 (Feed) — 8 credite', isVideo: false, credits: 8, duration: '—' },
  { value: 'Banner 1200×628', label: 'Banner 1200×628 — 8 credite', isVideo: false, credits: 8, duration: '—' },
];

export default function AiStudio() {
  const nav = useNavigate();
  const [params] = useSearchParams();

  const licRes = useResource<BrandLicense[]>(brandApi.getLicenses, []);
  const cmpRes = useResource<CampaignRecord[]>(brandApi.getCampaigns, []);
  const prodRes = useResource<BrandProduct[]>(brandApi.getProducts, []);

  const usableLicenses = useMemo(
    () => licRes.data.filter((l) => l.status === 'active' || l.status === 'expiring_soon'),
    [licRes.data],
  );

  const [licenseId, setLicenseId] = useState('lic-1');
  const [campaignId, setCampaignId] = useState(params.get('campaign') || 'cmp-1');
  const [productId, setProductId] = useState(params.get('product') || 'prod-1');
  const [format, setFormat] = useState<BrandCreative['format']>('Video 9:16 (Reels / TikTok)');
  const [channel, setChannel] = useState('Instagram Reels & TikTok');
  const [useVoice, setUseVoice] = useState(true);
  const [script, setScript] = useState('Dimineața aleg o rutină simplă în doi pași: Serul cu Vitamina C 15% pentru luminozitate, urmat de SPF 50. Textură lejeră, fără parfum.');
  const [caption, setCaption] = useState('Rutină simplă de dimineață cu ingrediente verificate. Descoperă gama Lumina Skincare. (Generat cu AI cu acordul creatorului)');
  const [cta, setCta] = useState('Descoperă produsul');

  useEffect(() => {
    const reqCreator = params.get('creator');
    if (!usableLicenses.length) return;
    if (reqCreator) {
      const clean = reqCreator.replace(/^@/, '').toLowerCase();
      const matched = usableLicenses.find(
        (l) => l.creatorId === reqCreator || l.creatorHandle.replace(/^@/, '').toLowerCase() === clean,
      );
      if (matched) {
        setLicenseId(matched.id);
        return;
      }
    }
    if (!usableLicenses.some((l) => l.id === licenseId)) {
      setLicenseId(usableLicenses[0].id);
    }
  }, [usableLicenses, params, licenseId]);
  // Previzualizare interactivă video
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [agreeRules, setAgreeRules] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const activeLicense = usableLicenses.find((l) => l.id === licenseId) ?? usableLicenses[0];
  const formatMeta = formatOptions.find((f) => f.value === format) ?? formatOptions[0];
  const product = prodRes.data.find((p) => p.id === productId);
  const campaign = cmpRes.data.find((c) => c.id === campaignId);
  const canUseVoice = Boolean(activeLicense?.usesVoice && formatMeta.isVideo);

  const suggestScript = () => {
    const pName = product?.name ?? 'produsul selectat';
    const benefit = product?.keyBenefits[0] ?? 'ingrediente testate dermatologic';
    setScript(`Dacă vrei o rutină clară și blândă, încearcă ${pName}. Formula are ${benefit.toLowerCase()} și se potrivește ușor în rutina ta zilnică.`);
    toast.info('Scenariu propus pe baza datelor produsului.');
  };

  const handleGenerate = async () => {
    if (!activeLicense) return;
    setSubmitting(true);
    try {
      await brandApi.generateCreative({
        campaignId: campaign?.id ?? 'cmp-1',
        campaignName: campaign?.name ?? 'Campanie activă',
        productName: product?.name ?? activeLicense.productName,
        creatorId: activeLicense.creatorId,
        creatorName: activeLicense.creatorName,
        creatorHandle: activeLicense.creatorHandle,
        format,
        channel,
        duration: formatMeta.duration,
        usesImage: activeLicense.usesImage,
        usesVoice: canUseVoice && useVoice,
        script: formatMeta.isVideo ? script.trim() : '—',
        caption: caption.trim(),
        cta: cta.trim() || 'Află mai multe',
        creditsUsed: formatMeta.credits,
      });
      setConfirmOpen(false);
      setAgreeRules(false);
      toast.success(`Reclama a fost generată (${formatMeta.credits} credite) și trimisă spre aprobarea lui ${activeLicense.creatorName}.`);
      nav('/brand/creatives');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Nu am putut genera reclama AI.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Generator reclame AI (AI Studio)"
        description="Configurează brief-ul, verifică permisiunile licenței, previzualizează materialul și trimite-l creatorului spre aprobare."
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="1. Licență, campanie și produs" description="Poți genera reclame AI doar pe baza unei licențe active cu consimțământ explicit." />
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                label="Creator și licență activă"
                value={activeLicense?.id ?? ''}
                onChange={(e) => setLicenseId(e.target.value)}
                options={usableLicenses.map((l) => ({
                  value: l.id,
                  label: `${l.creatorName} (${l.usesImage ? 'Imagine' : ''}${l.usesVoice ? ' + Voce' : ''}) — ${l.adsGenerated}/${l.maxAds}`,
                }))}
              />
              <SelectField
                label="Campanie asociată"
                value={campaignId}
                onChange={(e) => setCampaignId(e.target.value)}
                options={cmpRes.data.map((c) => ({ value: c.id, label: c.name }))}
              />
              <SelectField
                label="Produs promovat"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                options={prodRes.data.map((p) => ({ value: p.id, label: p.name }))}
              />
              <SelectField
                label="Format și cost"
                value={format}
                onChange={(e) => setFormat(e.target.value as BrandCreative['format'])}
                options={formatOptions.map((f) => ({ value: f.value, label: f.label }))}
              />
            </div>

            {activeLicense && (
              <div className="mt-4 rounded-control border border-border-light bg-surface-secondary p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-caption font-semibold">Permisiuni licență — {activeLicense.creatorName} ({activeLicense.creatorHandle})</p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeLicense.usesImage && <Badge status="success" icon={false}><ImageIcon size={14} aria-hidden />Imagine</Badge>}
                    {activeLicense.usesVoice ? (
                      <Badge status="success" icon={false}><Mic size={14} aria-hidden />Voce</Badge>
                    ) : (
                      <Badge status="neutral" icon={false}>Fără voce AI</Badge>
                    )}
                  </div>
                </div>
                <p className="mt-2 text-caption text-muted-light">
                  <strong>Canale permise:</strong> {activeLicense.channels.join(', ')} · <strong>Teritoriu:</strong> {activeLicense.territory}
                </p>
                <p className="mt-1 text-caption text-muted-light">
                  <strong>Restricții obligatorii:</strong> {activeLicense.restrictions.join(' · ')}
                </p>
              </div>
            )}
          </Card>

          <Card>
            <CardHeader
              title="2. Editor scenariu și text reclamă"
              action={<Button variant="secondary" size="sm" icon={<Sparkles size={16} aria-hidden />} onClick={suggestScript}>Propune scenariu</Button>}
            />
            <div className="space-y-4">
              <TextField label="Canal de publicare" value={channel} onChange={(e) => setChannel(e.target.value)} />
              {formatMeta.isVideo && (
                <>
                  <TextArea
                    label="Text rostit (script video)"
                    hint={`${script.length}/320 caractere · Evită promisiunile medicale sau nerealiste.`}
                    maxLength={320}
                    value={script}
                    onChange={(e) => setScript(e.target.value)}
                  />
                  <Checkbox
                    label={activeLicense?.usesVoice ? 'Folosește vocea licențiată a creatorului' : 'Vocea AI nu este inclusă în această licență (doar subtitrare / muzică)'}
                    checked={canUseVoice && useVoice}
                    disabled={!canUseVoice}
                    onChange={(e) => setUseVoice(e.target.checked)}
                  />
                </>
              )}
              <TextArea label="Descriere postare (caption)" value={caption} onChange={(e) => setCaption(e.target.value)} />
              <TextField label="Text buton CTA" value={cta} onChange={(e) => setCta(e.target.value)} />
            </div>
          </Card>
        </div>

        <aside aria-label="Previzualizare reclamă" className="space-y-4">
          <Card className="sticky top-24 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-h3 font-semibold">Previzualizare live</h2>
              <Badge status="ai" icon={false}><Coins size={14} aria-hidden />{formatMeta.credits} credite</Badge>
            </div>

            <figure
              className={`relative flex w-full flex-col items-center justify-between overflow-hidden rounded-card bg-background p-4 text-on-dark ${
                format.includes('9:16') ? 'aspect-[9/16] max-h-[460px]' : format.includes('4:5') ? 'aspect-[4/5]' : format.includes('1:1') ? 'aspect-square' : 'aspect-[1200/628]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <AiLabel />
                <span className="rounded-pill bg-background-secondary px-2.5 py-1 text-caption text-muted-dark">{formatMeta.duration}</span>
              </div>

              <div className="my-auto flex flex-col items-center gap-3 text-center">
                <Avatar name={activeLicense?.creatorName ?? 'Creator'} size={76} />
                <div>
                  <p className="font-semibold">{activeLicense?.creatorName ?? 'Selectează creator'}</p>
                  <p className="text-caption text-muted-dark">{product?.name}</p>
                </div>
                {formatMeta.isVideo && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPlaying((p) => !p)}
                      className="inline-flex h-11 items-center gap-2 rounded-pill bg-primary px-4 text-caption font-semibold text-on-light transition-ui hover:bg-primary-hover"
                      aria-label={playing ? 'Pauză previzualizare' : 'Redă previzualizare'}
                    >
                      {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
                      {playing ? 'Se redă (demo)' : 'Previzualizează'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      className="inline-flex size-11 items-center justify-center rounded-pill bg-background-secondary text-on-dark hover:bg-border-dark"
                      aria-label={muted ? 'Activează sunetul' : 'Oprește sunetul'}
                    >
                      {muted ? <VolumeX size={16} aria-hidden /> : <Volume2 size={16} aria-hidden />}
                    </button>
                  </div>
                )}
              </div>

              <div className="w-full space-y-2 rounded-control bg-background-secondary/95 p-3 text-left">
                {formatMeta.isVideo && script && (
                  <p className="line-clamp-3 text-caption text-on-dark">„{script}”</p>
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-caption text-muted-dark">{channel}</span>
                  <span className="shrink-0 rounded-sm bg-surface px-2.5 py-1 text-caption font-semibold text-on-light">{cta || 'Află mai multe'}</span>
                </div>
              </div>
            </figure>

            <Notice tone="info">
              <span className="inline-flex items-start gap-2">
                <ShieldCheck size={16} className="mt-0.5 shrink-0" aria-hidden />
                Materialul generat rămâne blocat până la aprobarea explicită a creatorului.
              </span>
            </Notice>

            <Button
              fullWidth
              disabled={!activeLicense || (formatMeta.isVideo && !script.trim())}
              icon={<Wand2 size={18} aria-hidden />}
              onClick={() => setConfirmOpen(true)}
            >
              Generează și trimite la aprobare ({formatMeta.credits} cr.)
            </Button>
          </Card>
        </aside>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => { setConfirmOpen(false); setAgreeRules(false); }}
        title="Confirmi generarea reclamei AI?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>Anulează</Button>
            <Button disabled={!agreeRules} loading={submitting} onClick={handleGenerate}>Confirmă ({formatMeta.credits} credite)</Button>
          </>
        }
      >
        <div className="space-y-4">
          <p>
            Se vor consuma <strong>{formatMeta.credits} credite</strong> din soldul companiei pentru a genera reclama cu <strong>{activeLicense?.creatorName}</strong>.
            Reclama va fi trimisă automat în panoul creatorului și va putea fi publicată doar după aprobarea acestuia.
          </p>
          <Checkbox
            label="Confirm că textul respectă restricțiile licenței și că reclama va păstra eticheta „Generat cu AI”."
            checked={agreeRules}
            onChange={(e) => setAgreeRules(e.target.checked)}
          />
        </div>
      </Modal>
    </>
  );
}
