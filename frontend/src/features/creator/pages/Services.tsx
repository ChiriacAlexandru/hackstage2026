import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { fmtMoney } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Badge, Button, Card, EmptyState, Modal, Notice, PageHeader, ResourceView, SelectField, Switch, TextArea, TextField } from '@/shared/components';
import { creatorApi } from '../api/client';
import type { Service } from '../api/types';

const groups: Array<[Service['type'], string, string]> = [
  ['classic', 'Colaborări clasice', 'Conținut filmat și publicat de tine.'],
  ['ai_license', 'Licențiere imagine și voce AI', 'Preț de bază; durata, canalele și teritoriul se negociază pe fiecare licență.'],
  ['message', 'Mesaje plătite', 'Brandurile plătesc credite ca să inițieze o conversație cu tine.'],
];
const blank: Service = { id: '', name: '', type: 'classic', description: '', price: 0, unit: 'per livrabil', deliveryDays: 7, active: true };

export default function Services() {
  const r = useResource<Service[]>(creatorApi.getServices, [], false);
  const [edit, setEdit] = useState<Service>();
  const [err, setErr] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string>();

  const save = async () => {
    if (!edit) return;
    if (!edit.name.trim() || edit.price <= 0) return setErr('Completează numele și un preț mai mare ca 0.');
    setSaving(true);
    try {
      await creatorApi.saveService({...edit,id:edit.id || crypto.randomUUID()});
      r.reload();
      setEdit(undefined);
      setMsg('Serviciul a fost salvat.');
    } catch (e) {setErr(e instanceof Error ? e.message : 'Salvarea a eșuat.');}
    finally {setSaving(false);}
  };
  async function toggle(s: Service) {
    try {await creatorApi.saveService({...s,active:!s.active}); r.reload();}
    catch {setMsg('Starea nu a putut fi modificată.');}
  }
  async function remove() {
    if (!edit?.id || !window.confirm('Ștergi acest serviciu?')) return;
    setSaving(true);
    try {await creatorApi.deleteService(edit.id);setEdit(undefined);r.reload();}
    catch {setErr('Serviciul nu a putut fi șters.');}
    finally {setSaving(false);}
  }

  return (
    <>
      <PageHeader demo={false} title="Servicii și tarife" description="Serviciile active apar pe profilul tău public." actions={<Button tone="dark" icon={<Plus size={18} aria-hidden />} onClick={() => { setErr(undefined); setEdit(blank); }}>Adaugă serviciu</Button>} />
      {msg && <Notice className="mb-4">{msg}</Notice>}
      <ResourceView {...r}>
        {r.data.length === 0 ? <EmptyState title="Nu ai servicii definite" description="Adaugă cel puțin un serviciu ca brandurile să-ți poată trimite cereri." action={<Button onClick={() => setEdit(blank)}>Adaugă serviciu</Button>} /> : (
          <div className="space-y-8">
            {groups.map(([type, title, desc]) => {
              const items = r.data.filter((s) => s.type === type);
              if (!items.length) return null;
              return (
                <section key={type} aria-labelledby={`g-${type}`}>
                  <h2 id={`g-${type}`} className="text-h3 font-semibold">{title}</h2>
                  <p className="mb-3 text-caption text-muted-dark">{desc}</p>
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {items.map((s) => (
                      <Card key={s.id} className="flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-2"><h3 className="font-semibold">{s.name}</h3>{s.active ? <Badge status="success">Activ</Badge> : <Badge status="pending">Inactiv</Badge>}</div>
                        <p className="text-caption text-muted-light">{s.description}</p>
                        <p className="mt-auto"><span className="text-h2 font-bold">{s.type === 'message' ? `${s.price} credite` : fmtMoney(s.price)}</span> <span className="text-caption text-muted-light">{s.unit}</span></p>
                        {s.deliveryDays && <p className="text-caption">Livrare în {s.deliveryDays} zile</p>}
                        <div className="flex items-center justify-between gap-2 border-t border-border-light pt-2">
                          <Switch checked={s.active} onChange={() => toggle(s)} label="Vizibil brandurilor" />
                        </div>
                        <Button variant="secondary" size="sm" icon={<Pencil size={16} aria-hidden />} onClick={() => { setErr(undefined); setEdit(s); }}>Editează</Button>
                      </Card>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </ResourceView>
      <Modal open={!!edit} onClose={() => setEdit(undefined)} title={edit?.id ? 'Editează serviciul' : 'Serviciu nou'}
        footer={<>{edit?.id && <Button variant="danger" disabled={saving} onClick={remove}>Șterge</Button>}<Button variant="secondary" onClick={() => setEdit(undefined)}>Anulează</Button><Button loading={saving} onClick={save}>Salvează</Button></>}>
        {edit && (
          <div className="grid gap-4 sm:grid-cols-2">
            {err && <Notice tone="error" className="sm:col-span-2">{err}</Notice>}
            <TextField className="sm:col-span-2" label="Nume serviciu" required value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
            <SelectField label="Tip" value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value as Service['type'] })} options={[{ value: 'classic', label: 'Colaborare clasică' }, { value: 'ai_license', label: 'Licențiere AI' }, { value: 'message', label: 'Mesaj plătit' }]} />
            <TextField label={edit.type === 'message' ? 'Preț (credite)' : 'Preț (RON)'} type="number" min={1} required value={edit.price || ''} onChange={(e) => setEdit({ ...edit, price: Number(e.target.value) })} />
            <TextField label="Unitate" value={edit.unit} onChange={(e) => setEdit({ ...edit, unit: e.target.value })} />
            <TextField label="Termen livrare (zile)" type="number" min={1} value={edit.deliveryDays ?? ''} onChange={(e) => setEdit({ ...edit, deliveryDays: Number(e.target.value) || undefined })} />
            <TextArea className="sm:col-span-2" label="Descriere" value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
            {edit.price > 0 && edit.type !== 'message' && <p className="text-caption text-muted-light sm:col-span-2">Primești aproximativ <strong className="text-on-light">{fmtMoney(edit.price * 0.85)}</strong> după comisionul de 15%.</p>}
          </div>
        )}
      </Modal>
    </>
  );
}
