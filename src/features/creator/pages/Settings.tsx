import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/core/session';
import { useResource } from '@/shared/hooks/useResource';
import { Button, Card, CardHeader, EmptyState, Modal, Notice, PageHeader, ResourceView, SelectField, Switch, TextField } from '@/shared/components';
import { creatorApi } from '../api/client';
import type { AccountSettings } from '../api/types';

const notifLabels: Record<keyof AccountSettings['notifications'], [string, string]> = {
  requests: ['Cereri de colaborare', 'Email + notificare în aplicație'],
  approvals: ['Reclame de aprobat', 'Recomandat: au termen de expirare'],
  messages: ['Mesaje noi', 'Când un brand îți scrie'],
  payments: ['Plăți și retrageri', 'Confirmări financiare'],
  marketing: ['Noutăți și sfaturi', 'Ocazional, max. 2 pe lună'],
};

export default function Settings() {
  const navigate = useNavigate();
  const { logout } = useSession();
  const r = useResource<AccountSettings | null>(creatorApi.getSettings, null);
  const [f, setF] = useState<AccountSettings | null>(null);
  const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [err, setErr] = useState<string>();
  const [del, setDel] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const [pwdOpen, setPwdOpen] = useState(false);
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdErr, setPwdErr] = useState<string>();

  useEffect(() => { setF(r.data); }, [r.data]);
  const upd = (p: Partial<AccountSettings>) => { setF((x) => x && { ...x, ...p }); setState('idle'); };

  const save = async () => {
    if (!f) return;
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr('Adresa de email nu este validă.');
    setErr(undefined);
    setState('saving');
    await creatorApi.saveSettings(f);
    setState('saved');
    toast.success('Setările contului au fost salvate.');
  };

  const changePassword = () => {
    if (!oldPwd) return setPwdErr('Introdu parola actuală.');
    if (newPwd.length < 8) return setPwdErr('Noua parolă trebuie să aibă cel puțin 8 caractere.');
    setPwdErr(undefined);
    setPwdOpen(false);
    setOldPwd('');
    setNewPwd('');
    toast.success('Parola a fost actualizată (mod demo).');
  };

  const deleteAccount = () => {
    setDel(false);
    setConfirmText('');
    logout();
    toast.info('Contul demo a fost deconectat. În producție, ștergerea este definitivă.');
    navigate('/');
  };

  return (
    <>
      <PageHeader title="Setări cont" description="Date de contact, securitate și notificări." />
      <ResourceView {...r}>
        {!f ? <EmptyState title="Setările nu sunt disponibile" /> : (
          <form className="max-w-3xl space-y-6" onSubmit={(e) => { e.preventDefault(); save(); }} noValidate>
            <Card>
              <CardHeader title="Cont" />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Email" type="email" autoComplete="email" required value={f.email} onChange={(e) => upd({ email: e.target.value })} error={err} />
                <TextField label="Telefon" type="tel" autoComplete="tel" value={f.phone} onChange={(e) => upd({ phone: e.target.value })} />
                <SelectField label="Limba interfeței" value={f.language} onChange={(e) => upd({ language: e.target.value })} options={[{ value: 'ro', label: 'Română' }, { value: 'en', label: 'English' }]} />
              </div>
            </Card>
            <Card>
              <CardHeader title="Securitate" />
              <Switch checked={f.twoFactor} onChange={(v) => upd({ twoFactor: v })} label="Autentificare în doi pași" description="Recomandat pentru conturile cu licențe active și retrageri." />
              {!f.twoFactor && <Notice tone="warning" className="mt-3">Fără 2FA, retragerile peste 5.000 RON necesită confirmare suplimentară pe email.</Notice>}
              <Button variant="secondary" className="mt-4" onClick={() => { setPwdErr(undefined); setPwdOpen(true); }}>Schimbă parola</Button>
            </Card>
            <Card>
              <CardHeader title="Notificări" />
              <div className="divide-y divide-border-light">
                {(Object.keys(notifLabels) as Array<keyof AccountSettings['notifications']>).map((k) => (
                  <div key={k} className="py-2"><Switch checked={f.notifications[k]} onChange={(v) => upd({ notifications: { ...f.notifications, [k]: v } })} label={notifLabels[k][0]} description={notifLabels[k][1]} /></div>
                ))}
              </div>
            </Card>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" tone="dark" loading={state === 'saving'} icon={<Save size={18} aria-hidden />}>Salvează setările</Button>
              {state === 'saved' && <Notice className="flex-1">Setările au fost salvate.</Notice>}
            </div>
            <Card className="border-error">
              <CardHeader title="Ștergerea contului" description="Șterge definitiv profilul, modelele AI de imagine și voce și istoricul de mesaje. Licențele active se încheie, iar soldul disponibil trebuie retras înainte." />
              <Button variant="danger" icon={<Trash2 size={18} aria-hidden />} onClick={() => setDel(true)}>Șterge contul</Button>
            </Card>
          </form>
        )}
      </ResourceView>

      <Modal
        open={pwdOpen}
        onClose={() => setPwdOpen(false)}
        title="Schimbă parola"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPwdOpen(false)}>Anulează</Button>
            <Button onClick={changePassword}>Actualizează parola</Button>
          </>
        }
      >
        <div className="space-y-4">
          {pwdErr && <Notice tone="error">{pwdErr}</Notice>}
          <TextField label="Parola actuală" type="password" value={oldPwd} onChange={(e) => setOldPwd(e.target.value)} />
          <TextField label="Parolă nouă" type="password" hint="Minimum 8 caractere." value={newPwd} onChange={(e) => setNewPwd(e.target.value)} />
        </div>
      </Modal>

      <Modal
        open={del}
        onClose={() => { setDel(false); setConfirmText(''); }}
        title="Ștergi definitiv contul?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDel(false)}>Anulează</Button>
            <Button variant="danger" disabled={confirmText !== 'ȘTERGE'} onClick={deleteAccount}>Șterge definitiv</Button>
          </>
        }
      >
        <p className="mb-4">Acțiunea nu poate fi anulată. Scrie <strong>ȘTERGE</strong> pentru a confirma.</p>
        <TextField label="Confirmare" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} autoComplete="off" />
      </Modal>
    </>
  );
}
