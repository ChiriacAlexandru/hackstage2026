import { useState } from 'react';
import { Check, Clock, Image as ImageIcon, Mic, PlayCircle, X } from 'lucide-react';
import { toast } from 'sonner';
import { fmtDate } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { AiLabel, Badge, Button, Card, Checkbox, ChipGroup, EmptyState, LinkButton, Modal, Notice, PageHeader, ResourceView, TextArea } from '@/shared/components';
import { creatorApi } from '../api/client';
import type { Approval } from '../api/types';

const reasons = ['Text nerealist / promisiuni false', 'Nu seamănă cu mine', 'Voce nenaturală', 'Ton nepotrivit', 'Încalcă restricțiile mele', 'Altul'];

export default function Approvals() {
  const r = useResource<Approval[]>(creatorApi.getApprovals, []);
  const [approve, setApprove] = useState<Approval>();
  const [reject, setReject] = useState<Approval>();
  const [checked, setChecked] = useState(false);
  const [why, setWhy] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string>();

  const decide = async (a: Approval, d: 'approve' | 'reject') => {
    if (d === 'reject' && !why.length) return setErr('Alege cel puțin un motiv, ca brandul să poată corecta reclama.');
    setBusy(true); await creatorApi.decideApproval(a.id, d, [...why, note].filter(Boolean).join('; '));
    r.setData((l) => l.filter((x) => x.id !== a.id));
    setBusy(false); setApprove(undefined); setReject(undefined); setChecked(false); setWhy([]); setNote(''); setErr(undefined);
    const text = d === 'approve'
      ? `Reclama pentru ${a.product} a fost aprobată și poate fi publicată de ${a.brand}.`
      : `Reclama pentru ${a.product} a fost respinsă. Brandul a primit motivul.`;
    setMsg(text);
    if (d === 'approve') toast.success(text);
    else toast.info(text);
  };

  return (
    <>
      <PageHeader title="Reclame în așteptarea aprobării" description="Reclamele generate cu imaginea sau vocea ta nu pot fi publicate până nu le aprobi. Cele neaprobate până la termen expiră automat." />
      {msg && <Notice className="mb-4">{msg}</Notice>}
      <ResourceView {...r}>
        {r.data.length === 0 ? <EmptyState title="Nicio reclamă de aprobat" description="Când un brand generează o reclamă pe baza unei licențe active, o vei vedea aici." action={<LinkButton to="/creator/creatives">Vezi istoricul</LinkButton>} /> : (
          <div className="space-y-6">
            {r.data.map((a) => (
              <Card key={a.id} className="grid gap-6 md:grid-cols-[minmax(0,240px)_1fr]">
                <AdPreview a={a} />
                <div className="flex min-w-0 flex-col gap-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div><p className="text-caption font-semibold text-muted-light">{a.brand}</p><h2 className="text-h3 font-semibold">{a.product}</h2></div>
                    <Badge status="warning" icon={false}><Clock size={14} aria-hidden />Expiră {fmtDate(a.expiresAt)}</Badge>
                  </div>
                  <dl className="grid gap-3 sm:grid-cols-2">
                    <div><dt className="text-caption text-muted-light">Format</dt><dd className="font-medium">{a.format}</dd></div>
                    <div><dt className="text-caption text-muted-light">Canal</dt><dd className="font-medium">{a.channel}</dd></div>
                    <div><dt className="text-caption text-muted-light">Folosește</dt><dd className="flex flex-wrap gap-2 font-medium">{a.usesImage && <span className="inline-flex items-center gap-1"><ImageIcon size={16} aria-hidden />Imaginea ta</span>}{a.usesVoice && <span className="inline-flex items-center gap-1"><Mic size={16} aria-hidden />Vocea ta</span>}</dd></div>
                    <div><dt className="text-caption text-muted-light">Trimisă</dt><dd className="font-medium">{fmtDate(a.submittedAt)}</dd></div>
                  </dl>
                  {a.script !== '—' && <div><p className="text-caption font-semibold text-muted-light">Text rostit</p><blockquote className="mt-1 rounded-control border-l-4 border-primary bg-surface-secondary p-3">„{a.script}”</blockquote></div>}
                  <div><p className="text-caption font-semibold text-muted-light">Descriere postare</p><p className="mt-1">{a.caption}</p></div>
                  <div className="mt-auto flex flex-wrap justify-end gap-2 border-t border-border-light pt-4">
                    <Button variant="danger" icon={<X size={18} aria-hidden />} onClick={() => { setErr(undefined); setReject(a); }}>Respinge</Button>
                    <Button icon={<Check size={18} aria-hidden />} onClick={() => setApprove(a)}>Aprobă</Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </ResourceView>

      <Modal open={!!approve} onClose={() => { setApprove(undefined); setChecked(false); }} title="Aprobi reclama?"
        footer={<><Button variant="secondary" onClick={() => setApprove(undefined)}>Anulează</Button><Button disabled={!checked} loading={busy} onClick={() => approve && decide(approve, 'approve')}>Aprob publicarea</Button></>}>
        {approve && (
          <div className="space-y-4">
            <p><strong>{approve.brand}</strong> va putea publica această reclamă pe <strong>{approve.channel}</strong>, în limitele licenței. Reclama rămâne marcată „Generat cu AI”.</p>
            <Checkbox label="Am vizionat reclama și confirm că mă reprezintă corect" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
          </div>
        )}
      </Modal>
      <Modal open={!!reject} onClose={() => setReject(undefined)} title="Respingi reclama?"
        footer={<><Button variant="secondary" onClick={() => setReject(undefined)}>Anulează</Button><Button variant="danger" loading={busy} onClick={() => reject && decide(reject, 'reject')}>Respinge reclama</Button></>}>
        <div className="space-y-4">
          {err && <Notice tone="error">{err}</Notice>}
          <ChipGroup legend="Motiv (obligatoriu)" options={reasons} value={why} onChange={setWhy} />
          <TextArea label="Detalii pentru brand (opțional)" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
      </Modal>
    </>
  );
}

/** Previzualizare placeholder. În producție: player video / imagine din API, cu watermark „Previzualizare”. */
function AdPreview({ a }: { a: Approval }) {
  const tall = a.format.includes('9:16');
  return (
    <figure className={`relative flex w-full items-center justify-center overflow-hidden rounded-card bg-background text-on-dark ${tall ? 'aspect-[9/16] max-h-96' : a.format.includes('4:5') ? 'aspect-[4/5]' : 'aspect-[1200/628] min-h-56'}`}>
      <div className="absolute left-3 top-3"><AiLabel /></div>
      <div className="flex flex-col items-center gap-2 p-4 text-center">
        {a.duration !== '—' ? <PlayCircle size={44} strokeWidth={1.5} aria-hidden /> : <ImageIcon size={40} strokeWidth={1.5} aria-hidden />}
        <span className="text-caption text-muted-dark">{a.format}{a.duration !== '—' && ` · ${a.duration}`}</span>
      </div>
      <figcaption className="absolute inset-x-0 bottom-0 bg-background-secondary px-3 py-2 text-center text-caption font-semibold">Previzualizare · nepublicabilă până la aprobare</figcaption>
    </figure>
  );
}
