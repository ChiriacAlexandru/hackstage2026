import { studioApi, videoFileUrl } from '../../brand/ai-studio/api';
import { useState } from 'react';
import { Check, Clock, FileText, Image as ImageIcon, Mic, X } from 'lucide-react';
import { toast } from 'sonner';
import { fmtDate } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { AiLabel, Badge, Button, Card, Checkbox, ChipGroup, EmptyState, LinkButton, Modal, Notice, PageHeader, ResourceView, TextArea } from '@/shared/components';
import { creatorApi } from '../api/client';
import type { Approval } from '../api/types';

const reasons = ['Text nerealist / promisiuni false', 'Nu seamănă cu mine', 'Voce nenaturală', 'Ton nepotrivit', 'Încalcă restricțiile mele', 'Altul'];

export default function Approvals() {
  const r = useResource<Approval[]>(creatorApi.getApprovals, []);
  const videos = useResource(studioApi.videoReviews, []);
  const [videoBusy, setVideoBusy] = useState(false);

  async function decideVideo(id: string, decision: 'approved' | 'rejected') {
    setVideoBusy(true);
    try {
      await studioApi.decideVideo(id, decision);
      videos.setData((items) => items.filter((video) => video.id !== id));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Decizia nu a putut fi salvată.');
    } finally {
      setVideoBusy(false);
    }
  }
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
    setBusy(true);
    try { await creatorApi.decideApproval(a.id, d, [...why, note].filter(Boolean).join('; '), a.version);
    r.setData((l) => l.filter((x) => x.id !== a.id));
    setBusy(false); setApprove(undefined); setReject(undefined); setChecked(false); setWhy([]); setNote(''); setErr(undefined);
    const text = d === 'approve'
      ? `Scenariul v${a.version} pentru ${a.product} a fost aprobat pentru producție. Materialul video final va necesita o verificare separată.`
      : `Reclama pentru ${a.product} a fost respinsă. Brandul a primit motivul.`;
    setMsg(text);
    if (d === 'approve') toast.success(text);
    else toast.info(text);
    } catch (e) { setErr(e instanceof Error ? e.message : 'Decizia nu a putut fi salvată.'); }
    finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Scenarii în așteptarea aprobării" description="Aprobă versiunea exactă a scenariului înainte de producție. Această aprobare nu autorizează publicarea unui videoclip final." />
      <section className="mb-6 space-y-3" aria-label="Videoclipuri finale">
        <h2 className="text-h2">Videoclipuri finale de aprobat</h2>
        <ResourceView {...videos}>
          {!videos.data.length && <p>Nu ai videoclipuri finale în așteptare.</p>}
          {videos.data.map((video) => (
            <Card key={video.id} className="space-y-3">
              <h3>{video.campaign}</h3>
              <video src={videoFileUrl(video.id)} controls controlsList="nodownload" playsInline className="max-h-96" aria-label="Videoclip de aprobat" />
              <div className="flex flex-wrap gap-2">
                <Button disabled={videoBusy} onClick={() => void decideVideo(video.id, 'approved')}>Aprobă videoclipul</Button>
                <Button disabled={videoBusy} variant="danger" onClick={() => void decideVideo(video.id, 'rejected')}>Respinge videoclipul</Button>
              </div>
            </Card>
          ))}
        </ResourceView>
      </section>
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
                  {a.content && <details className="rounded-control border border-border-light p-3"><summary className="cursor-pointer font-semibold">Toate instrucțiunile creative — v{a.version}</summary><CreativePreview value={a.content}/></details>}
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

      <Modal open={!!approve} onClose={() => { setApprove(undefined); setChecked(false); }} title="Aprobi scenariul pentru producție?"
        footer={<><Button variant="secondary" onClick={() => setApprove(undefined)}>Anulează</Button><Button disabled={!checked} loading={busy} onClick={() => approve && decide(approve, 'approve')}>Aprob scenariul</Button></>}>
        {approve && (
          <div className="space-y-4">
            {err && <Notice tone="error">{err}</Notice>}
            <p><strong>{approve.brand}</strong> va putea folosi scenariul v{approve.version} pentru producție în limitele licenței. Nu aprobi publicarea unui videoclip final prin această acțiune.</p>
            <Checkbox label="Am citit scenariul și instrucțiunile creative și aprob această versiune pentru producție" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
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
        <FileText size={44} strokeWidth={1.5} aria-hidden />
        <span className="text-caption text-muted-dark">{a.format}{a.duration !== '—' && ` · ${a.duration}`}</span>
      </div>
      <figcaption className="absolute inset-x-0 bottom-0 bg-background-secondary px-3 py-2 text-center text-caption font-semibold">Scenariu v{a.version} · fără material video</figcaption>
    </figure>
  );
}
function CreativePreview({value}:{value:Record<string,unknown>}) {
 return <dl className="space-y-2 pt-3">{Object.entries(value).map(([k,v])=><div key={k} className="break-words"><dt className="text-caption font-semibold">{k}</dt><dd className="whitespace-pre-wrap text-caption">{v&&typeof v==='object'?(Array.isArray(v)?v.map((item,i)=><div key={i}>{item&&typeof item==='object'?<CreativePreview value={item as Record<string,unknown>}/>:String(item)}</div>):<CreativePreview value={v as Record<string,unknown>}/>):String(v??'')}</dd></div>)}</dl>;
}
