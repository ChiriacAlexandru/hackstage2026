import LicenseList from '@/shared/pages/LicenseList';
import { useState } from 'react';
import { Ban, FileSignature, Globe2, Image as ImageIcon, Megaphone, Mic, CalendarRange } from 'lucide-react';
import { fmtDate, fmtMoney } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Badge, Button, Card, Checkbox, EmptyState, Modal, Notice, PageHeader, ResourceView, Tabs, type Status } from '@/shared/components';
import { creatorApi } from '../api/client';
import type { License } from '../api/types';

type Tab = 'active' | 'pending_consent' | 'ended';
const st: Record<License['status'], [Status, string]> = { active: ['success', 'Activă'], pending_consent: ['warning', 'Așteaptă acordul tău'], expired: ['pending', 'Expirată'], revoked: ['error', 'Revocată'] };

function AiLicenses() {
  const r = useResource<License[]>(creatorApi.getLicenses, []);
  const [tab, setTab] = useState<Tab>('active');
  const [consentFor, setConsentFor] = useState<License>();
  const [revokeFor, setRevokeFor] = useState<License>();
  const [c, setC] = useState({ image: false, voice: false, terms: false });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string>();

  const inTab = (l: License) => (tab === 'ended' ? l.status === 'expired' || l.status === 'revoked' : l.status === tab);
  const list = r.data.filter(inTab);
  const n = (t: Tab) => r.data.filter((l) => (t === 'ended' ? l.status === 'expired' || l.status === 'revoked' : l.status === t)).length;
  const canSign = consentFor && c.terms && (!consentFor.assets.includes('image') || c.image) && (!consentFor.assets.includes('voice') || c.voice);

  const sign = async () => {
    if (!consentFor || !canSign) return;
    setBusy(true); try { await creatorApi.giveLicenseConsent(consentFor.id, c);
    r.setData((l) => l.map((x) => (x.id === consentFor.id ? { ...x, status: 'active' } : x)));
    setBusy(false); setMsg(`Licența pentru ${consentFor.brand} este activă. Fiecare reclamă va veni la tine pentru aprobare.`); setConsentFor(undefined); setTab('active');
    } catch (e) { setMsg(e instanceof Error ? e.message : 'Acordul nu a putut fi salvat.'); } finally {setBusy(false);}
  };
  const revoke = async () => {
    if (!revokeFor) return;
    setBusy(true); try { await creatorApi.revokeLicense(revokeFor.id);
    r.setData((l) => l.map((x) => (x.id === revokeFor.id ? { ...x, status: 'revoked' } : x)));
    setBusy(false); setMsg(`Licența pentru ${revokeFor.brand} a fost revocată.`); setRevokeFor(undefined);
    } catch (e) { setMsg(e instanceof Error ? e.message : 'Revocarea nu a putut fi salvată.'); } finally {setBusy(false);}
  };

  return (
    <>
      <PageHeader title="Licențiere imagine și voce" description="Controlezi cine îți poate folosi imaginea și vocea în reclame AI, unde, cât timp și pentru ce produse." />
      {msg && <Notice className="mb-4">{msg}</Notice>}
      <Tabs label="Filtru licențe" value={tab} onChange={setTab} tabs={[{ id: 'active', label: 'Active', count: n('active') }, { id: 'pending_consent', label: 'De semnat', count: n('pending_consent') }, { id: 'ended', label: 'Încheiate', count: n('ended') }]} />
      <ResourceView {...r}>
        {list.length === 0 ? <EmptyState icon={<FileSignature size={26} strokeWidth={1.75} />} title="Nicio licență aici" description="Licențele apar când un brand îți propune folosirea imaginii sau vocii și accepți cererea." /> : (
          <div className="grid gap-4 lg:grid-cols-2">
            {list.map((l) => (
              <Card key={l.id} className="flex flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div><h2 className="text-h3 font-semibold">{l.brand}</h2><p className="text-caption text-muted-light">{l.product}</p></div>
                  <Badge status={st[l.status][0]}>{st[l.status][1]}</Badge>
                </div>
                <LicenseTerms l={l} />
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border-light pt-4">
                  <p><span className="text-h3 font-bold">{fmtMoney(l.fee)}</span> <span className="text-caption text-muted-light">total · {l.adsGenerated} reclame generate</span></p>
                  {l.status === 'pending_consent' && <Button icon={<FileSignature size={18} aria-hidden />} onClick={() => { setC({ image: false, voice: false, terms: false }); setConsentFor(l); }}>Revizuiește și semnează</Button>}
                  {l.status === 'active' && <Button variant="danger" icon={<Ban size={18} aria-hidden />} onClick={() => setRevokeFor(l)}>Revocă</Button>}
                </div>
              </Card>
            ))}
          </div>
        )}
      </ResourceView>

      <Modal size="lg" open={!!consentFor} onClose={() => setConsentFor(undefined)} title="Acord de licențiere"
        footer={<><Button variant="secondary" onClick={() => setConsentFor(undefined)}>Nu acum</Button><Button disabled={!canSign} loading={busy} onClick={sign}>Semnez și activez licența</Button></>}>
        {consentFor && (
          <div className="space-y-5">
            <p><strong>{consentFor.brand}</strong> solicită dreptul de a genera reclame cu AI pentru <strong>{consentFor.product}</strong>, în condițiile de mai jos.</p>
            <LicenseTerms l={consentFor} />
            <p className="rounded-control bg-surface-secondary p-4 text-caption">Onorariu brut: <strong>{fmtMoney(consentFor.fee)}</strong> Plata se gestionează separat. Fiecare reclamă generată trebuie aprobată de tine înainte de publicare. Restricțiile tale de categorii și branduri se aplică automat.</p>
            <fieldset className="space-y-4">
              <legend className="mb-2 font-semibold">Consimțământ separat pentru fiecare element</legend>
              {consentFor.assets.includes('image') && <Checkbox label="Sunt de acord cu folosirea imaginii mele" description="Doar pentru produsul, canalele, teritoriul și perioada de mai sus." checked={c.image} onChange={(e) => setC({ ...c, image: e.target.checked })} />}
              {consentFor.assets.includes('voice') && <Checkbox label="Sunt de acord cu folosirea vocii mele" description="Doar pe textele pe care le aprob individual." checked={c.voice} onChange={(e) => setC({ ...c, voice: e.target.checked })} />}
              <Checkbox label="Am citit termenii licenței și înțeleg că o pot revoca" description="Revocarea oprește reclamele noi; cele publicate rămân până la sfârșitul perioadei plătite." checked={c.terms} onChange={(e) => setC({ ...c, terms: e.target.checked })} />
            </fieldset>
          </div>
        )}
      </Modal>

      <Modal open={!!revokeFor} onClose={() => setRevokeFor(undefined)} title={`Revoci licența pentru ${revokeFor?.brand ?? ''}?`}
        footer={<><Button variant="secondary" onClick={() => setRevokeFor(undefined)}>Anulează</Button><Button variant="danger" loading={busy} onClick={revoke}>Revocă licența</Button></>}>
        <p>Brandul nu va mai putea genera reclame noi cu imaginea sau vocea ta. Reclamele deja aprobate rămân active până la {revokeFor && fmtDate(revokeFor.endDate)}, conform contractului. Pot exista penalități prevăzute în termeni.</p>
      </Modal>
    </>
  );
}

function LicenseTerms({ l }: { l: License }) {
  const row = (Icon: typeof Globe2, label: string, value: string) => (
    <div className="flex gap-3"><Icon size={18} className="mt-0.5 shrink-0 text-muted-light" aria-hidden /><div><dt className="text-caption text-muted-light">{label}</dt><dd className="font-medium">{value}</dd></div></div>
  );
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      <div className="flex gap-3"><span className="mt-0.5 flex shrink-0 gap-1 text-muted-light" aria-hidden>{l.assets.includes('image') && <ImageIcon size={18} />}{l.assets.includes('voice') && <Mic size={18} />}</span><div><dt className="text-caption text-muted-light">Elemente licențiate</dt><dd className="font-medium">{l.assets.map((a) => (a === 'image' ? 'Imagine' : 'Voce')).join(' + ')}</dd></div></div>
      {row(CalendarRange, 'Durată', `${fmtDate(l.startDate)} – ${fmtDate(l.endDate)}`)}
      {row(Megaphone, 'Canale', l.channels.join(', '))}
      {row(Globe2, 'Teritoriu', l.territory.join(', '))}
    </dl>
  );
}

export default function Licenses() { return <><AiLicenses /><LicenseList brand={false} /></>; }
