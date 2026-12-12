import { useEffect, useState } from 'react';
import { Plus, Save, ShieldBan, X } from 'lucide-react';
import { useResource } from '@/shared/hooks/useResource';
import { Button, Card, CardHeader, ChipGroup, EmptyState, Notice, PageHeader, ResourceView, Switch, TextField } from '@/shared/components';
import { creatorApi } from '../api/client';
import type { Restrictions as R } from '../api/types';

export default function Restrictions() {
  const r = useResource<R | null>(creatorApi.getRestrictions, null);
  const [f, setF] = useState<R | null>(null);
  const [brand, setBrand] = useState('');
  const [kw, setKw] = useState('');
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle');
  useEffect(() => { setF(r.data); }, [r.data]);
  const upd = (p: Partial<R>) => { setF((x) => x && { ...x, ...p }); setState('idle'); };

  const save = async () => { if (!f) return; setState('saving'); await creatorApi.saveRestrictions(f); setState('saved'); };

  return (
    <>
      <PageHeader title="Categorii și branduri interzise" description="Ce nu vrei să promovezi niciodată. Restricțiile blochează automat cererile, licențele și generarea reclamelor AI." />
      <ResourceView {...r}>
        {!f ? <EmptyState icon={<ShieldBan size={26} strokeWidth={1.75} />} title="Nu ai setat restricții" description="Fără restricții, brandurile din orice categorie legală îți pot trimite cereri." /> : (
          <div className="space-y-6">
            <Card>
              <CardHeader title="Categorii blocate" description="Brandurile din aceste categorii nu te vor găsi în căutare și nu pot genera reclame cu imaginea ta." />
              <ChipGroup legend="Selectează categoriile pe care le blochezi" options={creatorApi.restrictionCategoryOptions} value={f.categories} onChange={(v) => upd({ categories: v })} />
            </Card>
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader title="Branduri blocate" />
                <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (brand.trim() && !f.brands.includes(brand.trim())) upd({ brands: [...f.brands, brand.trim()] }); setBrand(''); }}>
                  <TextField className="flex-1" label="Nume brand" value={brand} onChange={(e) => setBrand(e.target.value)} />
                  <Button type="submit" variant="secondary" icon={<Plus size={18} aria-hidden />}>Adaugă</Button>
                </form>
                <TagList items={f.brands} empty="Niciun brand blocat." onRemove={(x) => upd({ brands: f.brands.filter((b) => b !== x) })} />
              </Card>
              <Card>
                <CardHeader title="Cuvinte și afirmații interzise" description="Reclamele AI care conțin aceste expresii sunt respinse automat." />
                <form className="flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (kw.trim() && !f.keywords.includes(kw.trim())) upd({ keywords: [...f.keywords, kw.trim()] }); setKw(''); }}>
                  <TextField className="flex-1" label="Expresie" value={kw} onChange={(e) => setKw(e.target.value)} />
                  <Button type="submit" variant="secondary" icon={<Plus size={18} aria-hidden />}>Adaugă</Button>
                </form>
                <TagList items={f.keywords} empty="Nicio expresie interzisă." onRemove={(x) => upd({ keywords: f.keywords.filter((b) => b !== x) })} />
              </Card>
            </div>
            <Card>
              <Switch checked={f.requireManualApproval} onChange={(v) => upd({ requireManualApproval: v })} label="Aprobare manuală pentru fiecare reclamă AI" description="Recomandat. Dacă dezactivezi, reclamele care respectă licența și restricțiile se aprobă automat după 72h." />
              {!f.requireManualApproval && <Notice tone="warning" className="mt-3">Reclamele se vor publica fără să le vezi. Poți reactiva oricând.</Notice>}
            </Card>
            <div className="flex flex-wrap items-center gap-3">
              <Button tone="dark" loading={state === 'saving'} icon={<Save size={18} aria-hidden />} onClick={save}>Salvează restricțiile</Button>
              {state === 'saved' && <Notice className="flex-1">Restricțiile au fost salvate și se aplică imediat.</Notice>}
            </div>
          </div>
        )}
      </ResourceView>
    </>
  );
}

function TagList({ items, empty, onRemove }: { items: string[]; empty: string; onRemove: (x: string) => void }) {
  if (!items.length) return <p className="mt-4 text-caption text-muted-light">{empty}</p>;
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {items.map((x) => (
        <li key={x} className="inline-flex items-center gap-1 rounded-pill border border-error bg-error-light pl-3 text-caption font-semibold text-error">
          <ShieldBan size={14} aria-hidden />{x}
          <button type="button" onClick={() => onRemove(x)} className="inline-flex size-11 items-center justify-center rounded-pill hover:bg-surface" aria-label={`Elimină ${x}`}><X size={16} aria-hidden /></button>
        </li>
      ))}
    </ul>
  );
}
