import { useState } from 'react';
import { Link2, RefreshCw, Unlink } from 'lucide-react';
import { fmtDate, fmtNum } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Badge, Button, Card, EmptyState, Modal, Notice, PageHeader, ResourceView } from '@/shared/components';
import { creatorApi } from '../api/client';
import type { SocialAccount } from '../api/types';
import { PlatformIcon, platformLabel } from './_shared';

export default function SocialAccounts() {
  const r = useResource<SocialAccount[]>(creatorApi.getSocialAccounts, []);
  const [busy, setBusy] = useState<string>();
  const [confirm, setConfirm] = useState<SocialAccount>();
  const [msg, setMsg] = useState<string>();

  const connect = async (a: SocialAccount) => {
    setBusy(a.id); await creatorApi.connectSocial(a.platform);
    r.setData((list) => list.map((x) => (x.id === a.id ? { ...x, connected: true, status: 'ok', lastSync: '2026-12-08', handle: x.handle || '@ana.demo' } : x)));
    setBusy(undefined); setMsg(`${platformLabel[a.platform]} a fost conectat. Analiza AI se actualizează în câteva minute.`);
  };
  const disconnect = async () => {
    if (!confirm) return;
    setBusy(confirm.id); await creatorApi.disconnectSocial(confirm.id);
    r.setData((list) => list.map((x) => (x.id === confirm.id ? { ...x, connected: false, status: 'disconnected' } : x)));
    setBusy(undefined); setMsg(`${platformLabel[confirm.platform]} a fost deconectat.`); setConfirm(undefined);
  };

  return (
    <>
      <PageHeader title="Conturi social media" description="Conectează conturile pentru statistici verificate și analiza AI a conținutului și audienței." />
      {msg && <Notice className="mb-4">{msg}</Notice>}
      <ResourceView {...r}>
        {r.data.length === 0 ? <EmptyState title="Niciun cont disponibil" description="Nu am putut găsi platformele suportate. Reîncearcă mai târziu." /> : (
          <div className="grid gap-4 md:grid-cols-2">
            {r.data.map((a) => (
              <Card key={a.id} className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <PlatformIcon platform={a.platform} />
                  <div className="flex-1"><h2 className="font-semibold">{platformLabel[a.platform]}</h2><p className="text-caption text-muted-light">{a.connected ? a.handle : 'Neconectat'}</p></div>
                  {a.status === 'ok' && <Badge status="success">Conectat</Badge>}
                  {a.status === 'expired' && <Badge status="warning">Reautorizare necesară</Badge>}
                  {a.status === 'disconnected' && <Badge status="pending">Neconectat</Badge>}
                </div>
                {a.connected && (
                  <dl className="grid grid-cols-3 gap-2 rounded-control bg-surface-secondary p-3 text-center">
                    <div><dt className="text-caption text-muted-light">Urmăritori</dt><dd className="font-bold">{fmtNum(a.followers)}</dd></div>
                    <div><dt className="text-caption text-muted-light">Engagement</dt><dd className="font-bold">{a.engagementRate}%</dd></div>
                    <div><dt className="text-caption text-muted-light">Sincronizat</dt><dd className="font-bold">{a.lastSync ? fmtDate(a.lastSync) : '—'}</dd></div>
                  </dl>
                )}
                <div className="mt-auto flex flex-wrap gap-2">
                  {a.status === 'disconnected' && <Button loading={busy === a.id} icon={<Link2 size={18} aria-hidden />} onClick={() => connect(a)}>Conectează {platformLabel[a.platform]}</Button>}
                  {a.status === 'expired' && <Button loading={busy === a.id} icon={<RefreshCw size={18} aria-hidden />} onClick={() => connect(a)}>Reautorizează</Button>}
                  {a.connected && <Button variant="ghost" icon={<Unlink size={18} aria-hidden />} onClick={() => setConfirm(a)}>Deconectează</Button>}
                </div>
              </Card>
            ))}
          </div>
        )}
      </ResourceView>
      <Modal open={!!confirm} onClose={() => setConfirm(undefined)} title={`Deconectezi ${confirm ? platformLabel[confirm.platform] : ''}?`}
        footer={<><Button variant="secondary" onClick={() => setConfirm(undefined)}>Anulează</Button><Button variant="danger" loading={!!busy} onClick={disconnect}>Deconectează</Button></>}>
        <p>Statisticile acestui cont nu vor mai fi actualizate și nu vor mai apărea verificate pe profilul tău public. Colaborările active nu sunt afectate.</p>
      </Modal>
    </>
  );
}
