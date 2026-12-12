import { useRef, useState } from 'react';
import { Check, Coins, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { fmtDate, fmtMoney } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Badge, Button, Card, CardHeader, Checkbox, Modal, PageHeader, ResourceView, Stat } from '@/shared/components';
import { brandApi } from '../api/client';
import type { BrandCreditsData, CreditPack } from '../api/types';

export default function Credits() {
  const r = useResource<BrandCreditsData | null>(brandApi.getCredits, null, { liveOnly:true });
  const [selectedPack, setSelectedPack] = useState<CreditPack | null>(null);
  const [confirmPay, setConfirmPay] = useState(false);
  const [buying, setBuying] = useState(false);

  const requestId = useRef('');
  const buy = async () => {
    if (!selectedPack || buying || !confirmPay) return;
    setBuying(true);
    try {
      r.setData(await brandApi.buyCredits(selectedPack.id, requestId.current));
      toast.success('Pachetul de test a fost adăugat.');
      setSelectedPack(null);
      setConfirmPay(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Încărcarea a eșuat.');
    } finally {setBuying(false);}
  };

  return (
    <>
      <PageHeader demo={false}
        title="Credite și achiziții"
        description="Soldul companiei și istoricul încărcărilor de test."
      />

      <ResourceView {...r}>
        {r.data && (
          <div className="space-y-6">
            <Stat label="Sold disponibil" value={`${r.data.balance} credite`} icon={<Coins size={20} />} />

            <div>
              <h2 className="mb-4 text-h2 font-bold text-on-dark">Pachete de credite</h2>
              <div className="grid gap-6 md:grid-cols-3">
                {r.data.packs.map((pack) => (
                  <Card key={pack.id} className="flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-h3 font-semibold">{pack.name}</h3>
                        <p className="text-caption text-muted-light">{pack.credits} credite{pack.bonus > 0 ? ` + ${pack.bonus} bonus` : ''}</p>
                      </div>
                      {pack.popular && <Badge status="ai" icon={false}>Cel mai ales</Badge>}
                    </div>
                    <p className="text-h1 font-bold">{fmtMoney(pack.priceRon)} <span className="text-caption font-normal text-muted-light">preț orientativ</span></p>
                    <p className="text-body text-muted-light">{pack.description}</p>
                    <div className="mt-auto pt-2">
                      <Button fullWidth variant={pack.popular ? 'primary' : 'secondary'} icon={<ShoppingCart size={18} aria-hidden />} disabled={!r.data?.simulationEnabled} onClick={() => { requestId.current = crypto.randomUUID(); setSelectedPack(pack); setConfirmPay(false); }}>
                        Alege pachetul
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">

              <Card>
                <CardHeader title="Istoric mișcări credite" description="Ultimele 50 de încărcări." />
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-body">
                    <thead>
                      <tr className="border-b border-border-light text-caption text-muted-light">
                        <th className="pb-2 pr-3 font-semibold">Dată</th>
                        <th className="pb-2 pr-3 font-semibold">Descriere</th>
                        <th className="pb-2 text-right font-semibold">Credite</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-light">
                      {!r.data.ledger.length && <tr><td colSpan={3}>Nu există încă tranzacții.</td></tr>}
                      {r.data.ledger.map((item) => (
                        <tr key={item.id}>
                          <td className="whitespace-nowrap py-3 pr-3 text-caption text-muted-light">{fmtDate(item.date)}</td>
                          <td className="py-3 pr-3">{item.description}</td>
                          <td className={`whitespace-nowrap py-3 text-right font-semibold ${item.delta > 0 ? 'text-success' : 'text-on-light'}`}>
                            {item.delta > 0 ? `+${item.delta}` : item.delta}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </div>
        )}
      </ResourceView>

      <Modal
        open={!!selectedPack}
        onClose={() => !buying && setSelectedPack(null)}
        title={selectedPack ? `Confirmă achiziția — ${selectedPack.name}` : 'Confirmă achiziția'}
        footer={
          <>
            <Button variant="secondary" disabled={buying} onClick={() => setSelectedPack(null)}>Anulează</Button>
            <Button disabled={!confirmPay} loading={buying} icon={<Check size={18} aria-hidden />} onClick={buy}>
              Adaugă creditele de test
            </Button>
          </>
        }
      >
        {selectedPack && (
          <div className="space-y-4">
            <dl className="space-y-2 rounded-control bg-surface-secondary p-4 text-body">
              <div className="flex justify-between"><dt className="text-muted-light">Pachet</dt><dd className="font-semibold">{selectedPack.name}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-light">Credite primite</dt><dd className="font-semibold">{selectedPack.credits + selectedPack.bonus} credite</dd></div>
            </dl>
            <Checkbox
              label="Confirm încărcarea de test"
              checked={confirmPay}
              onChange={(e) => setConfirmPay(e.target.checked)}
            />
          </div>
        )}
      </Modal>
    </>
  );
}
