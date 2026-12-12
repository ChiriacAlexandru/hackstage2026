import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Send, Sparkles } from 'lucide-react';
import { fmtNum } from '@/config/app';
import { Avatar, Button, LinkButton } from '@/shared/components';
import { cn } from '@/shared/components/cn';
import { brandApi } from '../api/client';
import type { BrandCampaign, BrandInfluencer, BrandProduct, Platform } from '../api/types';
import { platformLabel } from '../pages/_shared';
import { studioApi, type AdvertisementScript } from './api';
import './ad-wizard.css';

const STEPS = ['Produs', 'Creator', 'Reclama', 'Rezumat'] as const;
const OBJECTIVES: BrandCampaign['objective'][] = ['Lansare produs', 'Awareness', 'Conversii', 'Retargeting'];
const TONES = ['Prietenos', 'Energic', 'Elegant', 'Amuzant', 'Autentic'];
const DURATIONS = [15, 30, 45];
const PLATFORMS: Platform[] = ['instagram', 'tiktok', 'youtube', 'facebook'];
const LOADING_LINES = ['Citim brief-ul…', 'Alegem unghiul creativ…', 'Scriem scenele…', 'Potrivim tonul creatorului…', 'Punem la punct ultimele detalii…'];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const errText = (e: unknown) => (e instanceof Error ? e.message : 'Ceva nu a mers. Încearcă din nou.');

type Phase = 'form' | 'sending' | 'generating' | 'done' | 'error';

export function AdWizard({ products, creators, onSwitchPro }: { products: BrandProduct[]; creators: BrandInfluencer[]; onSwitchPro: (campaignId?: string, productId?: string) => void }) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd');
  const [phase, setPhase] = useState<Phase>('form');
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [creatorId, setCreatorId] = useState('');
  const [objective, setObjective] = useState<BrandCampaign['objective']>('Lansare produs');
  const [platform, setPlatform] = useState<Platform>('instagram');
  const [tone, setTone] = useState('Prietenos');
  const [duration, setDuration] = useState(15);
  const [brief, setBrief] = useState('');
  const [cta, setCta] = useState('');
  const [budget, setBudget] = useState('500');
  const [error, setError] = useState('');
  const [fieldErr, setFieldErr] = useState('');
  const [script, setScript] = useState<AdvertisementScript | null>(null);
  const [campaignId, setCampaignId] = useState('');
  const [lineIx, setLineIx] = useState(0);
  const campaignKey = useRef(crypto.randomUUID());
  const scriptKey = useRef(crypto.randomUUID());
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const product = products.find((p) => p.id === productId);
  const creator = creators.find((c) => c.id === creatorId);
  const aiCreators = useMemo(() => [...creators].sort((a, b) => Number(b.aiLicensingAvailable) - Number(a.aiLicensingAvailable) || (b.matchScore ?? 0) - (a.matchScore ?? 0)), [creators]);

  useEffect(() => {
    if (phase !== 'generating') return;
    const t = setInterval(() => setLineIx((i) => (i + 1) % LOADING_LINES.length), 3200);
    return () => clearInterval(t);
  }, [phase]);

  const go = (to: number) => { setDir(to > step ? 'fwd' : 'back'); setStep(to); setFieldErr(''); };
  const next = () => {
    if (step === 0 && !product) return setFieldErr('Alege un produs ca să continui.');
    if (step === 1 && !creator) return setFieldErr('Alege un creator ca să continui.');
    if (step === 2) {
      if (brief.trim().length < 15) return setFieldErr('Spune pe scurt ce vrei să transmită reclama (minim 15 caractere).');
      if (Number(budget) < 500) return setFieldErr('Bugetul minim este 500 RON.');
    }
    go(step + 1);
  };

  const launch = async () => {
    if (!product || !creator) return;
    setError('');
    try {
      let id = campaignId;
      if (!id) {
        setPhase('sending');
        const [created] = await Promise.all([
          brandApi.createCampaign({
            name: `${product.name} · ${creator.name}`.slice(0, 80),
            productId: product.id, productName: product.name, objective, type: 'ai_ads', status: 'active',
            budget: Number(budget), startDate: new Date().toISOString().slice(0, 10),
            endDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
            channels: [platform], brief: brief.trim(), targetAudience: product.targetAudience || '', deliverables: [],
            creators: [{ id: creator.id, name: creator.name, handle: creator.handle, role: 'Licență AI', status: 'pending', fee: creator.startingRate }],
            language: 'ro', durationSeconds: duration, aspectRatio: '9:16', tone, visualStyle: 'Realistic UGC', callToAction: cta.trim(), requirements: '', restrictions: '',
          }, campaignKey.current),
          wait(2300), // let the envelope finish its trip
        ]);
        id = created.id; setCampaignId(id);
      }
      if (!alive.current) return;
      setPhase('generating');
      const { id: scriptId } = await studioApi.generate({ campaignId: id, productId: product.id, collaborationId: null }, scriptKey.current);
      const started = Date.now();
      for (;;) {
        await wait(2000);
        if (!alive.current) return;
        const d = await studioApi.get(scriptId);
        if (d.status === 'READY' || d.status === 'EDITED') { setScript(d.content); setPhase('done'); return; }
        if (d.status === 'FAILED' || d.status === 'OUTDATED') throw new Error('Generarea nu a reușit. Încearcă din nou.');
        if (Date.now() - started > 5 * 60000) throw new Error('Generarea scenariului durează mai mult decât de obicei. Verifică mai târziu în modul profesional.');
      }
    } catch (e) {
      if (!alive.current) return;
      setError(errText(e)); setPhase('error');
    }
  };

  const reset = () => { setPhase('form'); setStep(0); setScript(null); setCampaignId(''); setBrief(''); setCta(''); campaignKey.current = crypto.randomUUID(); scriptKey.current = crypto.randomUUID(); };

  if (phase === 'sending') return (
    <Stage tone="wait" key="sending">
      <Envelope to={creator?.name ?? 'creator'} />
      <h2 className="aw-h">Trimitem invitația către {creator?.name}</h2>
      <p className="aw-sub" role="status">Creatorul primește campania și poate accepta colaborarea.</p>
    </Stage>
  );
  if (phase === 'generating') return (
    <Stage tone="wait" key="gen">
      <HourglassArt />
      <h2 className="aw-h">Ne gândim la reclama ta</h2>
      <p className="aw-sub" role="status" aria-live="polite" key={lineIx}><span className="aw-line">{LOADING_LINES[lineIx]}</span></p>
      <p className="aw-hint">De obicei durează sub un minut. Poți aștepta aici.</p>
    </Stage>
  );
  if (phase === 'error') return (
    <Stage tone="wait" key="err">
      <div className="aw-badge aw-badge--err" aria-hidden>!</div>
      <h2 className="aw-h">Nu am reușit</h2>
      <p className="aw-sub" role="alert">{error}</p>
      <div className="aw-actions aw-actions--center">
        <Button onClick={() => void launch()}>Încearcă din nou</Button>
        <Button variant="secondary" onClick={() => setPhase('form')}>Înapoi la pași</Button>
      </div>
    </Stage>
  );
  if (phase === 'done' && script) return (
    <div className="aw-done">
      <div className="aw-badge" aria-hidden><Check size={30} strokeWidth={3} /></div>
      <h2 className="aw-h">Scenariul este gata</h2>
      <p className="aw-sub">Invitația către {creator?.name} a fost trimisă. După acordul pentru imagine și voce și aprobarea scenariului, poți genera videoclipul în modul profesional.</p>
      <article className="aw-script">
        <header>
          <p className="aw-eyebrow">{script.platform} · {script.durationSeconds}s · {script.aspectRatio}</p>
          <h3>{script.title}</h3>
          <p className="aw-hook">„{script.hook}”</p>
          <p>{script.summary}</p>
        </header>
        <ol className="aw-scenes">
          {script.scenes.map((s, i) => (
            <li key={s.sceneNumber} style={{ ['--i' as string]: i }}>
              <span className="aw-t">{Math.round(s.startSecond)}–{Math.round(s.endSecond)}s</span>
              <div><strong>Scena {s.sceneNumber}</strong><p>{s.description}</p>{s.dialogue && <q>{s.dialogue}</q>}</div>
            </li>
          ))}
        </ol>
        <footer><span>Îndemn la acțiune</span><strong>{script.callToAction}</strong></footer>
      </article>
      <div className="aw-actions aw-actions--center">
        <Button icon={<Sparkles size={18} />} onClick={() => onSwitchPro(campaignId, productId)}>Editează în modul profesional</Button>
        <LinkButton variant="secondary" to={`/brand/campaigns/${campaignId}`}>Vezi campania</LinkButton>
        <Button variant="ghost" onClick={reset}>Creează altă reclamă</Button>
      </div>
    </div>
  );

  return (
    <div className="aw">
      <ol className="aw-rail" aria-label="Pașii reclamei">
        {STEPS.map((s, i) => (
          <li key={s} className={cn(i < step && 'is-done', i === step && 'is-now')} aria-current={i === step ? 'step' : undefined}>
            <span className="aw-dot">{i < step ? <Check size={14} strokeWidth={3} /> : i + 1}</span><span className="aw-lbl">{s}</span>
          </li>
        ))}
        <i className="aw-fill" style={{ ['--p' as string]: step / (STEPS.length - 1) }} aria-hidden />
      </ol>

      <div className="aw-stage">
        <div key={step} className={`aw-panel aw-in-${dir}`}>
          {step === 0 && (<>
            <h2 className="aw-h">Ce vrei să promovezi?</h2>
            <div className="aw-grid">
              {products.map((p) => (
                <button key={p.id} type="button" aria-pressed={p.id === productId} onClick={() => setProductId(p.id)} className="aw-choice">
                  <span className="aw-ph">{p.imageUrl ? <img src={p.imageUrl} alt="" /> : <Sparkles aria-hidden />}</span>
                  <strong>{p.name}</strong><small>{p.category}</small>
                  <span className="aw-tick" aria-hidden><Check size={14} strokeWidth={3} /></span>
                </button>
              ))}
            </div>
          </>)}
          {step === 1 && (<>
            <h2 className="aw-h">Cine să fie fața reclamei?</h2>
            {!aiCreators.length && <p className="aw-sub">Nu există creatori disponibili momentan.</p>}
            <div className="aw-grid">
              {aiCreators.map((c) => (
                <button key={c.id} type="button" disabled={!c.aiLicensingAvailable} aria-pressed={c.id === creatorId} onClick={() => setCreatorId(c.id)} className="aw-choice aw-creator">
                  <Avatar name={c.name} size={56} />
                  <strong>{c.name}</strong><small>@{c.handle.replace(/^@/, '')} · {fmtNum(c.followers)} urmăritori</small>
                  {c.aiLicensingAvailable
                    ? <em>{c.matchScore != null ? `Potrivire ${c.matchScore}%` : 'Disponibil pentru reclame AI'}</em>
                    : <em className="is-off">Nu oferă licență AI</em>}
                  <span className="aw-tick" aria-hidden><Check size={14} strokeWidth={3} /></span>
                </button>
              ))}
            </div>
          </>)}
          {step === 2 && (<>
            <h2 className="aw-h">Cum să arate reclama?</h2>
            <div className="aw-form">
              <Pills legend="Obiectiv" value={objective} options={OBJECTIVES.map((o) => [o, o])} onChange={(v) => setObjective(v as BrandCampaign['objective'])} />
              <Pills legend="Unde apare" value={platform} options={PLATFORMS.map((p) => [p, platformLabel[p]])} onChange={(v) => setPlatform(v as Platform)} />
              <Pills legend="Ton" value={tone} options={TONES.map((t) => [t, t])} onChange={setTone} />
              <Pills legend="Durată" value={String(duration)} options={DURATIONS.map((d) => [String(d), `${d} secunde`])} onChange={(v) => setDuration(Number(v))} />
              <label className="aw-field aw-wide"><span>Ce vrei să transmită reclama?</span>
                <textarea rows={3} value={brief} onChange={(e) => setBrief(e.target.value)} placeholder="ex. Cremă de față pentru ten sensibil, accent pe hidratare și rezultate în 7 zile." /></label>
              <label className="aw-field"><span>Îndemn la acțiune (opțional)</span>
                <input value={cta} onChange={(e) => setCta(e.target.value)} placeholder="ex. Comandă acum" /></label>
              <label className="aw-field"><span>Buget (RON)</span>
                <input type="number" min={500} step={50} inputMode="numeric" value={budget} onChange={(e) => setBudget(e.target.value)} /></label>
            </div>
          </>)}
          {step === 3 && (<>
            <h2 className="aw-h">Totul arată bine?</h2>
            <dl className="aw-sum">
              <div><dt>Produs</dt><dd>{product?.name}</dd></div>
              <div><dt>Creator</dt><dd>{creator?.name}</dd></div>
              <div><dt>Obiectiv</dt><dd>{objective}</dd></div>
              <div><dt>Platformă</dt><dd>{platformLabel[platform]} · {duration}s</dd></div>
              <div><dt>Ton</dt><dd>{tone}</dd></div>
              <div><dt>Buget</dt><dd>{budget} RON</dd></div>
              <div className="aw-wide"><dt>Mesaj</dt><dd>{brief}</dd></div>
            </dl>
            <p className="aw-hint">La final, {creator?.name} primește invitația la campanie și generăm scenariul reclamei.</p>
          </>)}
          {fieldErr && <p className="aw-err" role="alert">{fieldErr}</p>}
        </div>
      </div>

      <div className="aw-actions">
        <Button variant="ghost" icon={<ArrowLeft size={18} />} disabled={step === 0} onClick={() => go(step - 1)}>Înapoi</Button>
        {step < STEPS.length - 1
          ? <Button onClick={next}>Continuă <ArrowRight size={18} aria-hidden /></Button>
          : <Button icon={<Send size={18} />} onClick={() => void launch()}>Generează scenariul</Button>}
      </div>
      <button type="button" className="aw-pro" onClick={() => onSwitchPro()}>Vreau control complet → mod profesional</button>
    </div>
  );
}

function Stage({ children }: { children: React.ReactNode; tone?: string }) {
  return <div className="aw-wait" aria-busy="true">{children}</div>;
}

function Pills({ legend, value, options, onChange }: { legend: string; value: string; options: Array<[string, string]>; onChange: (v: string) => void }) {
  return (
    <fieldset className="aw-pills"><legend>{legend}</legend>
      <div>{options.map(([v, l]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>{l}</button>)}</div>
    </fieldset>
  );
}

/** A letter folds shut, flies to the creator and lands: "your invitation is on its way". */
function Envelope({ to }: { to: string }) {
  return (
    <div className="aw-env" role="img" aria-label={`Invitație trimisă către ${to}`}>
      <svg viewBox="0 0 220 120" width="260" aria-hidden>
        <g className="aw-env__fly">
          <rect className="aw-env__letter" x="58" y="26" width="84" height="54" rx="6" />
          <path className="aw-env__body" d="M40 44 h120 a6 6 0 0 1 6 6 v52 a6 6 0 0 1-6 6 h-120 a6 6 0 0 1-6-6 v-52 a6 6 0 0 1 6-6z" />
          <path className="aw-env__fold" d="M36 50 L100 92 L164 50" fill="none" />
          <path className="aw-env__flap" d="M38 46 L100 88 L162 46 Z" />
        </g>
        <g className="aw-env__trail"><path d="M10 70h22M0 82h30M14 94h18" /></g>
      </svg>
      <span className="aw-env__dest"><Avatar name={to} size={52} /></span>
    </div>
  );
}

function HourglassArt() {
  return (
    <div className="aw-glass" role="img" aria-label="Se generează reclama">
      <svg viewBox="0 0 80 110" width="120" aria-hidden>
        <defs><clipPath id="aw-bulbs"><path d="M16 8h48v12c0 14-14 22-14 35s14 21 14 35v12H16V90c0-14 14-22 14-35S16 34 16 20z" /></clipPath></defs>
        <g className="aw-glass__g">
          <g clipPath="url(#aw-bulbs)">
            <rect className="aw-sand aw-sand--top" x="10" y="8" width="60" height="47" />
            <rect className="aw-sand aw-sand--bot" x="10" y="55" width="60" height="47" />
            <rect className="aw-stream" x="39" y="50" width="2" height="48" />
          </g>
          <path className="aw-glass__outline" d="M16 8h48v12c0 14-14 22-14 35s14 21 14 35v12H16V90c0-14 14-22 14-35S16 34 16 20z" />
          <path className="aw-glass__cap" d="M10 8h60M10 102h60" />
        </g>
      </svg>
    </div>
  );
}
