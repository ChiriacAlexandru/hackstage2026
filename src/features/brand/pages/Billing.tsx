import { useState } from 'react';
import { Download, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import { fmtDate, fmtMoney } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Badge, Button, Card, CardHeader, EmptyState, PageHeader, ResourceView, Stat, Tabs } from '@/shared/components';
import { brandApi } from '../api/client';
import type { BrandInvoice } from '../api/types';

export default function Billing() {
  const r = useResource<BrandInvoice[]>(brandApi.getInvoices, []);
  const [tab, setTab] = useState<'all' | 'paid' | 'pending'>('all');

  const items = tab === 'all' ? r.data : r.data.filter((i) => i.status === tab);
  const totalPaid = r.data.filter((i) => i.status === 'paid').reduce((sum, i) => sum + i.amountRon + i.vatRon, 0);
  const totalPending = r.data.filter((i) => i.status === 'pending').reduce((sum, i) => sum + i.amountRon + i.vatRon, 0);

  return (
    <>
      <PageHeader
        title="Facturi și tranzacții"
        description="Istoricul plăților pentru credite, licențe AI și colaborări clasice, cu facturi fiscale descărcabile."
      />

      <ResourceView {...r}>
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Stat label="Total plătit (cu TVA)" value={fmtMoney(totalPaid)} icon={<Receipt size={20} />} />
            <Stat label="În așteptare / Escrow" value={fmtMoney(totalPending)} hint="Se eliberează la aprobare" />
            <Stat label="Facturi emise" value={r.data.length} hint="CUI RO41829310" />
          </div>

          <Tabs
            value={tab}
            onChange={(v) => setTab(v as 'all' | 'paid' | 'pending')}
            label="Filtrează facturi"
            tabs={[
              { id: 'all', label: 'Toate', count: r.data.length },
              { id: 'paid', label: 'Plătite', count: r.data.filter((i) => i.status === 'paid').length },
              { id: 'pending', label: 'În așteptare', count: r.data.filter((i) => i.status === 'pending').length },
            ]}
          />

          {items.length === 0 ? (
            <EmptyState title="Nicio factură în această categorie" description="Facturile generate pentru achiziții apar automat aici." />
          ) : (
            <Card>
              <CardHeader title="Registru facturi" />
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-body">
                  <thead>
                    <tr className="border-b border-border-light text-caption text-muted-light">
                      <th className="pb-3 pr-4 font-semibold">Nr. factură</th>
                      <th className="pb-3 pr-4 font-semibold">Dată</th>
                      <th className="pb-3 pr-4 font-semibold">Descriere</th>
                      <th className="pb-3 pr-4 font-semibold">Categorie</th>
                      <th className="pb-3 pr-4 font-semibold">Total (cu TVA)</th>
                      <th className="pb-3 pr-4 font-semibold">Status</th>
                      <th className="pb-3 text-right font-semibold">PDF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-light">
                    {items.map((inv) => (
                      <tr key={inv.id}>
                        <td className="whitespace-nowrap py-3.5 pr-4 font-semibold">{inv.number}</td>
                        <td className="whitespace-nowrap py-3.5 pr-4 text-caption text-muted-light">{fmtDate(inv.date)}</td>
                        <td className="py-3.5 pr-4">
                          <p className="font-medium">{inv.description}</p>
                          <p className="text-caption text-muted-light">{inv.paymentMethod}</p>
                        </td>
                        <td className="whitespace-nowrap py-3.5 pr-4"><Badge status="neutral" icon={false}>{inv.category}</Badge></td>
                        <td className="whitespace-nowrap py-3.5 pr-4 font-semibold">{fmtMoney(inv.amountRon + inv.vatRon)}</td>
                        <td className="whitespace-nowrap py-3.5 pr-4">
                          <Badge status={inv.status === 'paid' ? 'success' : 'warning'} icon={false}>
                            {inv.status === 'paid' ? 'Plătită' : 'În așteptare'}
                          </Badge>
                        </td>
                        <td className="whitespace-nowrap py-3.5 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={<Download size={16} aria-hidden />}
                            onClick={() => toast.info(`Descărcare PDF pentru ${inv.number} (mod demo).`)}
                          >
                            PDF
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      </ResourceView>
    </>
  );
}
