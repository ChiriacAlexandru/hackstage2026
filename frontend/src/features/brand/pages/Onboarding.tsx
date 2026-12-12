import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button, Card, Checkbox, ChipGroup, DemoTag, Logo, Notice, SelectField, TextArea, TextField, cn } from '@/shared/components';
import { brandApi } from '../api/client';

const steps = ['Date companie', 'Public și obiective', 'Primul produs', 'Confirmare'];
const industries = ['Cosmetice & îngrijire', 'Modă', 'Alimente & băuturi', 'Tech & electronice', 'Sport', 'Turism', 'Educație', 'Retail / e-commerce'];
const objectives = ['Awareness', 'Lansare produs', 'Conversii', 'Reclame AI scalabile', 'Colaborări pe termen lung'];

export default function Onboarding() {
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    companyName: '',
    industry: '',
    website: '',
    cui: '',
    targetAudience: '',
    objectives: ['Lansare produs', 'Reclame AI scalabile'] as string[],
    productName: '',
    productCategory: 'Beauty',
    productPrice: '149',
    productDesc: '',
    terms: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  useEffect(() => { void brandApi.getCompany().then(company => setForm(f => ({...f,companyName:f.companyName||company.name,industry:f.industry||company.industry,website:f.website||company.website,cui:f.cui||company.cui,targetAudience:f.targetAudience||company.targetAudience}))).catch(() => toast.error('Nu am putut încărca datele companiei.')); }, []);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (step === 0) {
      if (!form.companyName.trim()) e.companyName = 'Introdu numele companiei.';
      if (!form.industry) e.industry = 'Alege industria.';
    }
    if (step === 1 && form.objectives.length === 0) e.objectives = 'Alege cel puțin un obiectiv.';
    if (step === 3 && !form.terms) e.terms = 'Trebuie să accepți termenii pentru branduri.';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const next = async () => {
    if (!validate()) return;
    if (step < steps.length - 1) return setStep(step + 1);
    setSaving(true);
    try { await brandApi.completeOnboarding(form);
    if (form.productName.trim()) {
      await brandApi.saveProduct({
        id: '',
        name: form.productName.trim(),
        category: form.productCategory,
        price: Number(form.productPrice) || 0,
        sku: `SKU-${Date.now().toString().slice(-4)}`,
        url: form.website,
        description: form.productDesc.trim(),
        keyBenefits: [],
        targetAudience: form.targetAudience,
        active: true,
      });
    }
    setSaving(false);
    toast.success('Configurarea brandului a fost finalizată!');
    nav('/brand/dashboard');
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Configurarea nu a putut fi salvată.'); }
    finally { setSaving(false); }
  };

  return (
    <div className="min-h-dvh px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Logo to="/" />
          <div className="flex items-center gap-3">
            <DemoTag tone="dark" />
            <Link to="/brand/dashboard" className="inline-flex min-h-11 items-center text-caption font-semibold text-muted-dark underline underline-offset-4 hover:text-on-dark">
              Completez mai târziu
            </Link>
          </div>
        </div>
        <h1 className="text-h1 font-bold">Configurează profilul companiei</h1>
        <p className="mt-2 text-muted-dark">Aceste informații ne ajută să recomandăm creatori relevanți și să pregătim brief-urile campaniilor.</p>

        <ol className="my-8 grid grid-cols-4 gap-2" aria-label="Pași">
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
              <TextField label="Nume companie" required value={form.companyName} onChange={(e) => set('companyName', e.target.value)} error={errors.companyName} />
              <SelectField label="Industrie" value={form.industry} onChange={(e) => set('industry', e.target.value)} options={industries.map((i) => ({ value: i, label: i }))} />
              <TextField label="Website" type="url" placeholder="https://companie.ro" value={form.website} onChange={(e) => set('website', e.target.value)} />
              <TextField label="CUI / Cod fiscal" placeholder="RO12345678" value={form.cui} onChange={(e) => set('cui', e.target.value)} />
            </div>
          )}
          {step === 1 && (
            <div className="space-y-5">
              <ChipGroup legend="Obiective principale pe platformă" options={objectives} value={form.objectives} onChange={(v) => set('objectives', v)} />
              {errors.objectives && <p role="alert" className="text-caption font-medium text-error">{errors.objectives}</p>}
              <TextArea label="Public țintă" hint="Vârstă, orașe, interese — folosit pentru AI Matching." value={form.targetAudience} onChange={(e) => set('targetAudience', e.target.value)} />
            </div>
          )}
          {step === 2 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField className="sm:col-span-2" label="Numele primului produs (opțional)" placeholder="ex. Ser Vitamina C 15%" value={form.productName} onChange={(e) => set('productName', e.target.value)} />
              <TextField label="Categorie" value={form.productCategory} onChange={(e) => set('productCategory', e.target.value)} />
              <TextField label="Preț orientativ (RON)" type="number" min={0} value={form.productPrice} onChange={(e) => set('productPrice', e.target.value)} />
              <TextArea className="sm:col-span-2" label="Descriere scurtă" hint="Ajută AI Studio și creatorii să înțeleagă beneficiile cheie." value={form.productDesc} onChange={(e) => set('productDesc', e.target.value)} />
            </div>
          )}
          {step === 3 && (
            <div className="space-y-4">
              <dl className="grid gap-3 rounded-control bg-surface-secondary p-4 text-body sm:grid-cols-2">
                <div><dt className="text-caption text-muted-light">Companie</dt><dd className="font-semibold">{form.companyName}</dd></div>
                <div><dt className="text-caption text-muted-light">Industrie</dt><dd className="font-semibold">{form.industry}</dd></div>
                <div><dt className="text-caption text-muted-light">Obiective</dt><dd className="font-semibold">{form.objectives.join(', ')}</dd></div>
                <div><dt className="text-caption text-muted-light">Produs inițial</dt><dd className="font-semibold">{form.productName || 'Se adaugă ulterior'}</dd></div>
              </dl>
              <Notice tone="info">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck size={18} aria-hidden />
                  Orice reclamă AI necesită licență activă, etichetare „Generat cu AI” și aprobarea explicită a creatorului înainte de publicare.
                </span>
              </Notice>
              <Checkbox label="Accept Termenii pentru branduri, regulile de licențiere AI și Politica de confidențialitate" checked={form.terms} onChange={(e) => set('terms', e.target.checked)} />
              {errors.terms && <p role="alert" className="text-caption font-medium text-error">{errors.terms}</p>}
            </div>
          )}

          <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-border-light pt-5">
            <Button variant="secondary" icon={<ArrowLeft size={18} aria-hidden />} onClick={() => setStep(step - 1)} disabled={step === 0}>Înapoi</Button>
            <Button onClick={next} loading={saving} icon={step === steps.length - 1 ? <Check size={18} aria-hidden /> : undefined}>
              {step === steps.length - 1 ? 'Finalizează configurarea' : <>Continuă <ArrowRight size={18} aria-hidden /></>}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
