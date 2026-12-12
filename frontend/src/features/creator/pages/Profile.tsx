import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Save } from 'lucide-react';
import { toast } from 'sonner';
import { useResource } from '@/shared/hooks/useResource';
import { Avatar, Badge, Button, Card, CardHeader, ChipGroup, EmptyState, Notice, PageHeader, ResourceView, TextArea, TextField } from '@/shared/components';
import { creatorApi } from '../api/client';
import type { CreatorProfile } from '../api/types';

const allCats = ['Beauty', 'Lifestyle', 'Modă', 'Travel', 'Fitness', 'Food', 'Tech', 'Gaming', 'Parenting', 'Business'];

export default function Profile() {
  const r = useResource<CreatorProfile | null>(creatorApi.getProfile, null);
  const [form, setForm] = useState<CreatorProfile | null>(null);
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => { setForm(r.data); }, [r.data]);
  const set = <K extends keyof CreatorProfile>(k: K, v: CreatorProfile[K]) => { setForm((f) => f && { ...f, [k]: v }); setState('idle'); };

  const save = async () => {
    if (!form) return;
    const e: Record<string, string> = {};
    if (!form.displayName.trim()) e.displayName = 'Numele afișat este obligatoriu.';
    if (form.categories.length === 0) e.categories = 'Alege cel puțin o categorie.';
    setErr(e); if (Object.keys(e).length) return;
    setState('saving');
    try {
      await creatorApi.updateProfile(form);
      setState('saved');
      toast.success('Profilul a fost actualizat.');
    } catch {
      setState('error');
      toast.error('Nu am putut salva profilul. Încearcă din nou.');
    }
  };

  return (
    <>
      <PageHeader title="Profil public" description="Ce văd brandurile în marketplace și pe pagina ta publică." />
      <ResourceView {...r}>
        {!form ? <EmptyState title="Profilul nu este creat" description="Completează configurarea inițială pentru a-ți crea profilul." /> : (
          <div className="grid gap-6 xl:grid-cols-3">
            <form className="space-y-6 xl:col-span-2" onSubmit={(e) => { e.preventDefault(); save(); }} noValidate>
              <Card>
                <CardHeader title="Identitate" />
                <div className="mb-5 flex flex-wrap items-center gap-4">
                  <Avatar name={form.displayName || '?'} size={72} />
                  <div>
                    <Button variant="secondary" size="sm" onClick={() => toast.info('În prototipul demo se folosește avatarul generat. În producție se încarcă fotografie 3:4.')}>
                      Schimbă fotografia
                    </Button>
                    <p className="mt-1 text-caption text-muted-light">JPG sau PNG, minim 600×800px (3:4). Folosește doar fotografii proprii.</p>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField label="Nume afișat" required value={form.displayName} onChange={(e) => set('displayName', e.target.value)} error={err.displayName} />
                  <TextField label="Handle" value={form.handle} onChange={(e) => set('handle', e.target.value)} />
                  <TextField label="Localitate" value={form.location} onChange={(e) => set('location', e.target.value)} />
                  <TextField label="Limbi" hint="Separate prin virgulă" value={form.languages.join(', ')} onChange={(e) => set('languages', e.target.value.split(',').map((s) => s.trim()))} />
                  <TextArea className="sm:col-span-2" label="Bio" maxLength={280} hint={`${form.bio.length}/280 caractere`} value={form.bio} onChange={(e) => set('bio', e.target.value)} />
                </div>
              </Card>
              <Card>
                <CardHeader title="Categorii și mesaje" />
                <ChipGroup legend="Categorii de conținut" options={allCats} value={form.categories} onChange={(v) => set('categories', v)} />
                {err.categories && <p role="alert" className="mt-2 text-caption font-medium text-error">{err.categories}</p>}
                <TextField className="mt-5 max-w-xs" type="number" min={5} max={200} label="Cost mesaj inițial (credite)" hint="Cât plătește un brand ca să îți scrie prima dată. Filtrează mesajele nerelevante." value={form.messagePriceCredits} onChange={(e) => set('messagePriceCredits', Number(e.target.value))} />
              </Card>
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" tone="dark" loading={state === 'saving'} icon={<Save size={18} aria-hidden />}>Salvează modificările</Button>
                {state === 'saved' && <Notice className="flex-1">Profilul a fost actualizat.</Notice>}
                {state === 'error' && <Notice tone="error" className="flex-1">Nu am putut salva. Încearcă din nou.</Notice>}
              </div>
            </form>
            <aside aria-label="Previzualizare card marketplace">
              <Card className="sticky top-24 overflow-hidden p-0!">
                <div className="flex aspect-[3/4] items-center justify-center bg-primary-light" role="img" aria-label="Fotografie de profil (lipsă în demo)"><Avatar name={form.displayName || '?'} size={96} /></div>
                <div className="space-y-3 p-5">
                  <div><p className="text-h3 font-semibold">{form.displayName}</p><p className="text-caption text-muted-light">{form.handle} · {form.location}</p></div>
                  <div className="flex flex-wrap gap-1.5">{form.categories.map((c) => <Badge key={c} icon={false}>{c}</Badge>)}</div>
                  <p className="text-caption text-muted-light">Previzualizare a cardului din marketplace. Scorul de potrivire AI apare doar pentru branduri și doar cu date suficiente.</p>
                  <Link to={form.publicUrl} className="inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4">Deschide pagina publică <ExternalLink size={16} aria-hidden /></Link>
                  <div className="h-2 rounded-pill bg-surface-secondary" role="progressbar" aria-valuenow={form.profileCompletion} aria-valuemin={0} aria-valuemax={100} aria-label="Profil completat"><div className="h-full rounded-pill bg-success" style={{ width: `${form.profileCompletion}%` }} /></div>
                  <p className="text-caption font-semibold">Profil completat {form.profileCompletion}%</p>
                </div>
              </Card>
            </aside>
          </div>
        )}
      </ResourceView>
    </>
  );
}
