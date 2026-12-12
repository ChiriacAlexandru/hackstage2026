import { useState } from 'react';
import { ArrowDownToLine, Clock, Landmark, Wallet } from 'lucide-react';
import { fmtDate, fmtMoney } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Badge, Button, Card, CardHeader, Checkbox, EmptyState, Modal, Notice, PageHeader, ResourceView, Stat, TextField, type Status } from '@/shared/components';
import { creatorApi } from '../api/client';
import type { Earnings as E, Transaction } from '../api/types';

const typeL: Record<Transaction['type'], string> = { licensing: 'Licențiere', collaboration: 'Colaborare', message: 'Mesaje', withdrawal: 'Retragere', fee: 'Comision' };
const stL: Record<Transaction['status'], [Status, string]> = { completed: ['success', 'Finalizată'], pending: ['pending', 'În așteptare'], failed: ['error', 'Eșuată'] };
const MIN = 100;

export default function Earnings() {
  const r = useResource<E | null>(creatorApi.getEarnings, null);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string>();
  const d = r.data;

  const withdraw = async () => {
    if (!d) return;
    const v = Number(amount);
    if (!v || v < MIN) return setErr(`Suma minimă este ${fmtMoney(MIN)}.`);
    if (v > d.available) return setErr(`Poți retrage maximum ${fmtMoney(d.available)}.`);
    setBusy(true); await creatorApi.requestWithdrawal(v);
    r.setData({ ...d, available: d.available - v, transactions: [{ id: `tx${Date.now()}`, date: '2026-12-08', description: 'Retragere în cont bancar', type: 'withdrawal', amount: -v, status: 'pending' }, ...d.transactions] });
    setBusy(false); setOpen(false); setAmount(''); setOk(false); setMsg(`Cererea de retragere de ${fmtMoney(v)} a fost înregistrată. Banii ajung în 1–3 zile lucrătoare.`);
  };

  return (
    <>
      <PageHeader title="Venituri și retrageri" description="Câștigurile din colaborări, licențiere și conversații plătite, după comisionul platformei."
        actions={d && <Button tone="dark" icon={<ArrowDownToLine size={18} aria-hidden />} disabled={d.available < MIN} onClick={() => { setErr(undefined); setOpen(true); }}>Retrage bani</Button>} />
      {msg && <Notice className="mb-4">{msg}</Notice>}
      <ResourceView {...r}>
        {!d ? <EmptyState icon={<Wallet size={26} strokeWidth={1.75} />} title="Nu ai încă venituri" description="Primele câștiguri apar după prima colaborare finalizată sau licență activă." /> : (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Stat label="Sold disponibil" value={fmtMoney(d.available)} icon={<Wallet size={20} />} hint="Poate fi retras acum" />
              <Stat label="În așteptare" value={fmtMoney(d.pending)} icon={<Clock size={20} />} hint="Blocat în escrow până la livrare / aprobare" />
              <Stat label="Total câștigat" value={fmtMoney(d.lifetime)} hint={`Comision platformă: ${d.commissionRate}%`} />
            </div>
            <Card>
              <CardHeader title="Tranzacții" action={d.payoutMethod && <span className="inline-flex items-center gap-1.5 text-caption font-semibold"><Landmark size={16} aria-hidden />{d.payoutMethod}</span>} />
              {d.transactions.length === 0 ? <p className="text-muted-light">Nicio tranzacție.</p> : (
                <>
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left">
                      <thead><tr className="border-b border-border-light text-caption text-muted-light"><th className="py-2 font-semibold">Data</th><th className="font-semibold">Descriere</th><th className="font-semibold">Tip</th><th className="font-semibold">Stare</th><th className="text-right font-semibold">Sumă</th></tr></thead>
                      <tbody>{d.transactions.map((t) => (
                        <tr key={t.id} className="border-b border-border-light last:border-0">
                          <td className="py-3 whitespace-nowrap">{fmtDate(t.date)}</td><td className="font-medium">{t.description}</td><td>{typeL[t.type]}</td>
                          <td><Badge status={stL[t.status][0]}>{stL[t.status][1]}</Badge></td>
                          <td className={`text-right font-semibold whitespace-nowrap ${t.amount < 0 ? '' : 'text-success'}`}>{t.amount > 0 ? '+' : '−'}{fmtMoney(Math.abs(t.amount))}</td>
                        </tr>))}
                      </tbody>
                    </table>
                  </div>
                  <ul className="divide-y divide-border-light md:hidden">{d.transactions.map((t) => (
                    <li key={t.id} className="flex items-start justify-between gap-3 py-3">
                      <div><p className="font-medium">{t.description}</p><p className="text-caption text-muted-light">{fmtDate(t.date)} · {typeL[t.type]}</p><Badge className="mt-1" status={stL[t.status][0]}>{stL[t.status][1]}</Badge></div>
                      <span className={`font-semibold whitespace-nowrap ${t.amount < 0 ? '' : 'text-success'}`}>{t.amount > 0 ? '+' : '−'}{fmtMoney(Math.abs(t.amount))}</span>
                    </li>))}
                  </ul>
                </>
              )}
            </Card>
          </div>
        )}
      </ResourceView>
      <Modal open={open} onClose={() => setOpen(false)} title="Retragere în cont bancar"
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Anulează</Button><Button disabled={!ok} loading={busy} onClick={withdraw}>Confirm retragerea</Button></>}>
        {d && (
          <div className="space-y-4">
            <p>Disponibil: <strong>{fmtMoney(d.available)}</strong> · Cont: <strong>{d.payoutMethod ?? 'neconfigurat'}</strong></p>
            <TextField label="Suma (RON)" type="number" inputMode="decimal" min={MIN} max={d.available} value={amount} onChange={(e) => { setAmount(e.target.value); setErr(undefined); }} error={err} hint={`Minim ${fmtMoney(MIN)}. Fără taxe de retragere.`} />
            <Button variant="ghost" size="sm" onClick={() => setAmount(String(d.available))}>Retrage tot soldul</Button>
            <Checkbox label={`Confirm transferul${amount ? ` de ${fmtMoney(Number(amount) || 0)}` : ''} în contul ${d.payoutMethod ?? ''}`} checked={ok} onChange={(e) => setOk(e.target.checked)} />
          </div>
        )}
      </Modal>
    </>
  );
}
