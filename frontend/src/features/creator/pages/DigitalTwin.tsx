import { useState } from 'react';
import { Image as ImageIcon, Info, Mic, Trash2, Upload } from 'lucide-react';
import { fmtDate } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Badge, Button, Card, CardHeader, Checkbox, EmptyState, Modal, Notice, PageHeader, ResourceView, Switch } from '@/shared/components';
import { creatorApi } from '../api/client';
import type { DigitalTwin as DT } from '../api/types';

const statusBadge = { not_started: <Badge status="pending">Neînceput</Badge>, processing: <Badge status="warning">În procesare</Badge>, ready: <Badge status="success">Gata</Badge> };

export default function DigitalTwin() {
  const r = useResource<DT | null>(creatorApi.getDigitalTwin, null);
  const [del, setDel] = useState<'image' | 'voice'>();
  const [ack, setAck] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string>();
  const d = r.data;

  const remove = async () => {
    if (!del || !d) return;
    setBusy(true); await creatorApi.deleteDigitalTwin(del);
    r.setData({ ...d, [del]: del === 'image' ? { status: 'not_started', samples: 0, requiredSamples: 20 } : { status: 'not_started', minutes: 0, requiredMinutes: 10 } });
    setBusy(false); setDel(undefined); setAck(false); setMsg(del === 'image' ? 'Modelul de imagine a fost șters. Licențele de imagine au fost suspendate.' : 'Modelul de voce a fost șters. Licențele de voce au fost suspendate.');
  };

  return (
    <>
      <PageHeader title="Configurare imagine și voce AI" description="Creează modelele folosite pentru reclamele generate cu AI. Doar tu le controlezi: nicio reclamă nu se generează fără licență activă și aprobarea ta." />
      {msg && <Notice className="mb-4">{msg}</Notice>}
      <ResourceView {...r}>
        {!d ? <EmptyState title="Nu ai configurat încă imaginea sau vocea" description="Încarcă fotografii și înregistrări audio pentru a crea modelele." /> : (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="flex flex-col">
                <CardHeader title={<span className="inline-flex items-center gap-2"><ImageIcon size={20} aria-hidden />Model de imagine</span>} action={statusBadge[d.image.status]} />
                <Progress label="Fotografii încărcate" value={d.image.samples} max={d.image.requiredSamples} unit="fotografii" />
                <ul className="my-4 list-disc space-y-1 pl-5 text-caption text-muted-light"><li>Minim 20 fotografii clare, lumină naturală, unghiuri diferite</li><li>Doar fotografii cu tine, fără alte persoane sau minori</li><li>Fără filtre puternice</li></ul>
                {d.image.updatedAt && <p className="mb-4 text-caption text-muted-light">Actualizat {fmtDate(d.image.updatedAt)}</p>}
                <div className="mt-auto flex flex-wrap gap-2">
                  <Button icon={<Upload size={18} aria-hidden />}>Încarcă fotografii</Button>
                  {d.image.status !== 'not_started' && <Button variant="danger" icon={<Trash2 size={18} aria-hidden />} onClick={() => setDel('image')}>Șterge modelul</Button>}
                </div>
              </Card>
              <Card className="flex flex-col">
                <CardHeader title={<span className="inline-flex items-center gap-2"><Mic size={20} aria-hidden />Model de voce</span>} action={statusBadge[d.voice.status]} />
                <Progress label="Audio înregistrat" value={d.voice.minutes} max={d.voice.requiredMinutes} unit="minute" />
                <ul className="my-4 list-disc space-y-1 pl-5 text-caption text-muted-light"><li>Minim 10 minute de vorbire naturală</li><li>Fără muzică de fundal, cameră liniștită</li><li>Citește textele de calibrare propuse</li></ul>
                <div className="mt-auto flex flex-wrap gap-2">
                  <Button icon={<Upload size={18} aria-hidden />}>Încarcă audio</Button>
                  {d.voice.status !== 'not_started' && <Button variant="danger" icon={<Trash2 size={18} aria-hidden />} onClick={() => setDel('voice')}>Șterge modelul</Button>}
                </div>
              </Card>
            </div>
            <Card>
              <CardHeader title="Protecții" />
              <Switch checked={d.watermark} onChange={(v) => r.setData({ ...d, watermark: v })} label="Marcaj invizibil și etichetă „Generat cu AI”" description="Recomandat. Toate reclamele generate cu modelele tale sunt marcate și pot fi verificate." />
              <div className="mt-4 flex gap-3 rounded-control bg-surface-secondary p-4 text-caption"><Info size={18} className="shrink-0" aria-hidden /><p>Modelele nu sunt partajate cu brandurile. Brandurile primesc doar reclamele finale, după ce le aprobi în <strong>Aprobări reclame</strong>. Poți șterge oricând modelele; licențele active se suspendă automat.</p></div>
            </Card>
          </div>
        )}
      </ResourceView>
      <Modal open={!!del} onClose={() => { setDel(undefined); setAck(false); }} title={`Ștergi modelul de ${del === 'image' ? 'imagine' : 'voce'}?`}
        footer={<><Button variant="secondary" onClick={() => setDel(undefined)}>Anulează</Button><Button variant="danger" disabled={!ack} loading={busy} onClick={remove}>Șterge definitiv</Button></>}>
        <p className="mb-4">Acțiunea este ireversibilă. Licențele care folosesc acest model vor fi suspendate, iar brandurile vor fi notificate. Reclamele deja publicate rămân sub termenii licenței inițiale.</p>
        <Checkbox label="Înțeleg că ștergerea este definitivă" checked={ack} onChange={(e) => setAck(e.target.checked)} />
      </Modal>
    </>
  );
}

function Progress({ label, value, max, unit }: { label: string; value: number; max: number; unit: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div>
      <div className="mb-1 flex justify-between text-caption"><span className="font-medium">{label}</span><span className="font-semibold">{value} / {max} {unit}</span></div>
      <div className="h-2.5 rounded-pill bg-surface-secondary" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}><div className={`h-full rounded-pill ${pct >= 100 ? 'bg-success' : 'bg-on-light'}`} style={{ width: `${pct}%` }} /></div>
    </div>
  );
}
