import { useState } from 'react';
import { Lightbulb, RefreshCw, ShieldCheck } from 'lucide-react';
import { fmtDate } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Badge, BarList, Button, Card, CardHeader, Donut, EmptyState, LinkButton, Notice, PageHeader, ResourceView } from '@/shared/components';
import { creatorApi } from '../api/client';
import type { ContentAnalysis as CA } from '../api/types';
import { platformLabel } from './_shared';

export default function ContentAnalysis() {
  const r = useResource<CA | null>(creatorApi.getContentAnalysis, null);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const rerun = async () => { setRunning(true); await creatorApi.rerunContentAnalysis(); setRunning(false); setDone(true); };
  const d = r.data;
  return (
    <>
      <PageHeader title="Analiza conținutului cu AI" description="Ce teme, formate și ton recunoaște AI-ul în postările tale. Brandurile văd un rezumat, nu postările brute."
        actions={d && <Button tone="dark" loading={running} icon={<RefreshCw size={18} aria-hidden />} onClick={rerun}>Rulează din nou</Button>} />
      {done && <Notice className="mb-4">Analiza a fost pornită. Rezultatele noi apar în aproximativ 10 minute.</Notice>}
      <ResourceView {...r}>
        {!d ? <EmptyState title="Nu avem încă ce analiza" description="Conectează cel puțin un cont social cu minimum 20 de postări publice." action={<LinkButton to="/creator/social-accounts">Conectează un cont</LinkButton>} /> : (
          <div className="space-y-6">
            <p className="text-caption text-muted-dark">{d.analyzedPosts} postări analizate · ultima rulare {fmtDate(d.lastRun)} · rezultatele sunt estimări AI, nu garanții de performanță.</p>
            <div className="grid gap-6 lg:grid-cols-2">
              <Card><CardHeader title="Teme principale" description="Ponderea temelor în conținutul tău." /><BarList data={d.themes} label="Teme principale" /></Card>
              <Card><CardHeader title="Formate" /><Donut data={d.formats} label="Distribuție formate" /></Card>
              <Card>
                <CardHeader title="Ton și siguranță brand" />
                <div className="mb-5 flex flex-wrap gap-2">{d.tone.map((t) => <Badge key={t} icon={false}>{t}</Badge>)}</div>
                <div className="flex items-center gap-4 rounded-control bg-success-light p-4">
                  <ShieldCheck size={28} className="text-success" aria-hidden />
                  <div><p className="text-h2 font-bold text-success">{d.brandSafety}/100</p><p className="text-caption">Scor de siguranță brand: fără limbaj ofensator sau subiecte sensibile detectate.</p></div>
                </div>
              </Card>
              <Card>
                <CardHeader title="Recomandări AI" />
                <ul className="space-y-3">{d.insights.map((i) => <li key={i} className="flex gap-3"><Lightbulb size={20} className="mt-0.5 shrink-0" aria-hidden /><span>{i}</span></li>)}</ul>
              </Card>
            </div>
            <Card>
              <CardHeader title="Postări cu cel mai bun engagement" />
              <div className="overflow-x-auto">
                <table className="w-full min-w-[480px] text-left text-body">
                  <thead><tr className="border-b border-border-light text-caption text-muted-light"><th className="py-2 font-semibold">Postare</th><th className="font-semibold">Platformă</th><th className="font-semibold">Data</th><th className="text-right font-semibold">Engagement</th></tr></thead>
                  <tbody>{d.topPosts.map((p) => <tr key={p.id} className="border-b border-border-light last:border-0"><td className="py-3 font-medium">{p.title}</td><td>{platformLabel[p.platform]}</td><td className="whitespace-nowrap">{fmtDate(p.date)}</td><td className="text-right font-semibold">{p.engagement}%</td></tr>)}</tbody>
                </table>
              </div>
            </Card>
          </div>
        )}
      </ResourceView>
    </>
  );
}
