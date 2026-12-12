import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button, Card, Checkbox, ChipGroup, DemoTag, Logo, Notice, SelectField, TextArea, TextField, cn } from '@/shared/components';
import { creatorApi } from '../api/client';
import { PlatformIcon, platformLabel } from './_shared';
import type { Platform } from '../api/types';

const steps = ['Date de bază', 'Nișă și public', 'Conturi sociale', 'Imagine și voce AI', 'Confirmare'];
const categories = ['Beauty', 'Lifestyle', 'Modă', 'Travel', 'Fitness', 'Food', 'Tech', 'Gaming', 'Parenting', 'Business'];

export default function Onboarding() {
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: '', handle: '', location: '', bio: '', cats: [] as string[], language: 'ro', connected: [] as Platform[], aiInterest: 'later', terms: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (step === 0) { if (!form.name.trim()) e.name = 'Completează numele afișat.'; if (!/^@?[\w.]{2,}$/.test(form.handle)) e.handle = 'Introdu un handle valid, ex. @numele.tau'; }
    if (step === 1 && form.cats.length === 0) e.cats = 'Alege cel puțin o categorie.';
    if (step === 4 && !form.terms) e.terms = 'Trebuie să accepți termenii pentru a continua.';
    setErrors(e); return !Object.keys(e).length;
  };
  const next = async () => {
    if (!validate()) return;
    if (step < steps.length - 1) return setStep(step + 1);
    setSaving(true);
    await creatorApi.completeOnboarding(form);
    setSaving(false);
    toast.success('Profilul de creator a fost configurat!');
    nav(form.aiInterest === 'now' ? '/creator/digital-twin' : '/creator/dashboard');
  };

  return (
    <div className="min-h-dvh px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Logo to="/" />
          <div className="flex items-center gap-3"><DemoTag tone="dark" /><Link to="/creator/dashboard" className="inline-flex min-h-11 items-center text-caption font-semibold text-muted-dark underline underline-offset-4 hover:text-on-dark">Completez mai târziu</Link></div>
        </div>
        <h1 className="text-h1 font-bold">Configurează-ți profilul de creator</h1>
        <p className="mt-2 text-muted-dark">Durează aproximativ 5 minute. Poți modifica totul ulterior.</p>

        <ol className="my-8 grid grid-cols-5 gap-2" aria-label="Pași">
          {steps.map((s, i) => (
            <li key={s} aria-current={i === step ? 'step' : undefined} className="flex flex-col gap-2">
              <span className={cn('h-1.5 rounded-pill', i <= step ? 'bg-primary' : 'bg-border-dark')} aria-hidden />
              <span className={cn('hidden text-caption sm:block', i === step ? 'font-semibold text-on-dark' : 'text-muted-dark')}>{s}</span>
            </li>
          ))}
        </ol>
        <p className="mb-3 text-caption font-semibold text-muted-dark sm:hidden">Pasul {step + 1} din {steps.length}: {steps[step]}</p>

        <Card>
          <h2 className="mb-5 text-h2 font-semibold">{steps[step]}</h2>
          {step === 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Nume afișat" required value={form.name} onChange={(e) => set('name', e.target.value)} error={errors.name} autoComplete="name" />
              <TextField label="Handle principal" required placeholder="@numele.tau" value={form.handle} onChange={(e) => set('handle', e.target.value)} error={errors.handle} />
              <TextField label="Localitate" placeholder="ex. Cluj-Napoca" value={form.location} onChange={(e) => set('location', e.target.value)} />
              <SelectField label="Limba principală a conținutului" value={form.language} onChange={(e) => set('language', e.target.value)} options={[{ value: 'ro', label: 'Română' }, { value: 'en', label: 'Engleză' }, { value: 'hu', label: 'Maghiară' }]} />
              <TextArea className="sm:col-span-2" label="Bio scurt" hint="Maxim 280 de caractere. Apare pe profilul public." maxLength={280} value={form.bio} onChange={(e) => set('bio', e.target.value)} />
            </div>
          )}
          {step === 1 && (
            <>
              <ChipGroup legend="Categoriile tale de conținut" options={categories} value={form.cats} onChange={(v) => set('cats', v)} />
              {errors.cats && <p role="alert" className="mt-2 text-caption font-medium text-error">{errors.cats}</p>}
              <p className="mt-4 text-caption text-muted-light">Le folosim pentru potrivirea cu brandurile. Categoriile pe care NU vrei să le promovezi le setezi separat, la Restricții.</p>
            </>
          )}
          {step === 2 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {(['instagram', 'tiktok', 'youtube', 'facebook'] as Platform[]).map((p) => {
                const on = form.connected.includes(p);
                return (
                  <button key={p} type="button" aria-pressed={on} onClick={() => set('connected', on ? form.connected.filter((x) => x !== p) : [...form.connected, p])}
                    className={cn('flex min-h-14 items-center gap-3 rounded-control border px-4 text-left font-semibold transition-ui', on ? 'border-success bg-success-light' : 'border-muted-light hover:bg-surface-secondary')}>
                    <PlatformIcon platform={p} /> <span className="flex-1">{platformLabel[p]}</span>
                    {on ? <span className="inline-flex items-center gap-1 text-caption text-success"><Check size={16} aria-hidden />Conectat</span> : <span className="text-caption text-muted-light">Conectează</span>}
                  </button>
                );
              })}
              <p className="text-caption text-muted-light sm:col-span-2">Conectarea folosește autorizarea oficială a platformei (OAuth). Nu îți cerem parola. Ai nevoie de cel puțin un cont pentru analiza AI.</p>
            </div>
          )}
          {step === 3 && (
            <fieldset className="space-y-3">
              <legend className="mb-2 text-body text-muted-light">Licențierea imaginii și vocii este opțională. Nicio reclamă nu se generează fără acordul tău explicit pentru fiecare licență.</legend>
              {[['now', 'Vreau să configurez acum', 'Te ducem la Imagine și voce AI după finalizare.'], ['later', 'Mai târziu', 'Poți activa oricând din meniu.'], ['no', 'Nu sunt interesat(ă)', 'Profilul tău va accepta doar colaborări clasice.']].map(([v, l, d]) => (
                <label key={v} className={cn('flex min-h-14 cursor-pointer items-start gap-3 rounded-control border p-4', form.aiInterest === v ? 'border-on-light bg-surface-secondary' : 'border-muted-light')}>
                  <input type="radio" name="ai" value={v} checked={form.aiInterest === v} onChange={() => set('aiInterest', v)} className="mt-1 size-5 accent-[var(--text-on-light)]" />
                  <span><span className="block font-semibold">{l}</span><span className="text-caption text-muted-light">{d}</span></span>
                </label>
              ))}
            </fieldset>
          )}
          {step === 4 && (
            <div className="space-y-4">
              <dl className="grid gap-3 rounded-control bg-surface-secondary p-4 text-body sm:grid-cols-2">
                <div><dt className="text-caption text-muted-light">Nume</dt><dd className="font-semibold">{form.name || '—'}</dd></div>
                <div><dt className="text-caption text-muted-light">Handle</dt><dd className="font-semibold">{form.handle || '—'}</dd></div>
                <div><dt className="text-caption text-muted-light">Categorii</dt><dd className="font-semibold">{form.cats.join(', ') || '—'}</dd></div>
                <div><dt className="text-caption text-muted-light">Conturi conectate</dt><dd className="font-semibold">{form.connected.map((p) => platformLabel[p]).join(', ') || 'Niciunul'}</dd></div>
              </dl>
              <Notice tone="info"><span className="inline-flex items-center gap-2"><ShieldCheck size={18} aria-hidden />Datele tale sunt analizate de AI doar pentru potrivirea cu brandurile. Nu sunt vândute terților.</span></Notice>
              <Checkbox label="Accept Termenii pentru creatori și Politica de confidențialitate" checked={form.terms} onChange={(e) => set('terms', e.target.checked)} />
              {errors.terms && <p role="alert" className="text-caption font-medium text-error">{errors.terms}</p>}
            </div>
          )}
          <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-border-light pt-5">
            <Button variant="secondary" icon={<ArrowLeft size={18} aria-hidden />} onClick={() => setStep(step - 1)} disabled={step === 0}>Înapoi</Button>
            <Button onClick={next} loading={saving} icon={step === steps.length - 1 ? <Check size={18} aria-hidden /> : undefined}>
              {step === steps.length - 1 ? 'Finalizează' : <>Continuă <ArrowRight size={18} aria-hidden /></>}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
