import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { fmtDate, fmtNum } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Badge, Card, EmptyState, PageHeader, ResourceView, SelectField, type Status } from '@/shared/components';
import { creatorApi } from '../api/client';
import type { Creative } from '../api/types';
import { typeLabel, typeStatus } from './_shared';

const st: Record<Creative['status'], [Status, string]> = { approved: ['success', 'Aprobată'], published: ['success', 'Publicată'], rejected: ['error', 'Respinsă'], expired: ['pending', 'Expirată'] };

export default function Creatives() {
  const r = useResource<Creative[]>(creatorApi.getCreatives, []);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [type, setType] = useState('all');
  const list = useMemo(() => r.data.filter((c) => (status === 'all' || c.status === status) && (type === 'all' || c.type === type) && `${c.brand} ${c.product}`.toLowerCase().includes(q.toLowerCase())), [r.data, q, status, type]);

  return (
    <>
      <PageHeader title="Istoric reclame" description="Toate reclamele cu imaginea sau vocea ta: aprobate, publicate, respinse sau expirate." />
      <ResourceView {...r}>
        {r.data.length === 0 ? <EmptyState title="Nu există încă reclame" description="Istoricul se completează după primele aprobări." /> : (
          <Card className="p-0! sm:p-0!">
            <div className="grid gap-3 border-b border-border-light p-4 sm:grid-cols-3 sm:p-6">
              <label className="relative flex flex-col gap-1.5 sm:col-span-1">
                <span className="text-caption font-semibold">Caută</span>
                <Search size={18} className="pointer-events-none absolute bottom-3 left-3 text-muted-light" aria-hidden />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Brand sau produs" className="min-h-11 w-full rounded-control border border-muted-light pl-10 pr-3 text-base placeholder:text-muted-light" />
              </label>
              <SelectField label="Stare" value={status} onChange={(e) => setStatus(e.target.value)} options={[{ value: 'all', label: 'Toate' }, ...Object.entries(st).map(([v, [, l]]) => ({ value: v, label: l }))]} />
              <SelectField label="Tip" value={type} onChange={(e) => setType(e.target.value)} options={[{ value: 'all', label: 'Toate' }, { value: 'ai_ad', label: 'Reclamă AI' }, { value: 'classic', label: 'Colaborare clasică' }]} />
            </div>
            {list.length === 0 ? <p className="p-6 text-center text-muted-light" role="status">Niciun rezultat pentru filtrele alese.</p> : (
              <>
                {/* Desktop: tabel în container cu scroll; mobil: carduri (DESIGN §4) */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left">
                    <thead><tr className="border-b border-border-light text-caption text-muted-light"><th className="px-6 py-3 font-semibold">Brand / produs</th><th className="font-semibold">Tip</th><th className="font-semibold">Format · canal</th><th className="font-semibold">Data</th><th className="font-semibold">Stare</th><th className="px-6 text-right font-semibold">Afișări</th></tr></thead>
                    <tbody>
                      {list.map((c) => (
                        <tr key={c.id} className="border-b border-border-light last:border-0">
                          <td className="px-6 py-4"><p className="font-semibold">{c.brand}</p><p className="text-caption text-muted-light">{c.product}</p>{c.reason && <p className="text-caption text-error">Motiv: {c.reason}</p>}</td>
                          <td><Badge status={typeStatus[c.type]}>{typeLabel[c.type]}</Badge></td>
                          <td className="text-caption">{c.format}<br />{c.channel}</td>
                          <td className="whitespace-nowrap">{fmtDate(c.date)}</td>
                          <td><Badge status={st[c.status][0]}>{st[c.status][1]}</Badge></td>
                          <td className="px-6 text-right font-semibold">{c.impressions ? fmtNum(c.impressions) : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="divide-y divide-border-light md:hidden">
                  {list.map((c) => (
                    <li key={c.id} className="space-y-2 p-4">
                      <div className="flex items-start justify-between gap-2"><div><p className="font-semibold">{c.brand}</p><p className="text-caption text-muted-light">{c.product}</p></div><Badge status={st[c.status][0]}>{st[c.status][1]}</Badge></div>
                      <div className="flex flex-wrap gap-2"><Badge status={typeStatus[c.type]}>{typeLabel[c.type]}</Badge></div>
                      <p className="text-caption">{c.format} · {c.channel} · {fmtDate(c.date)}{c.impressions ? ` · ${fmtNum(c.impressions)} afișări` : ''}</p>
                      {c.reason && <p className="text-caption text-error">Motiv: {c.reason}</p>}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>
        )}
      </ResourceView>
    </>
  );
}
