import { useState } from 'react';
import { Check, Coins, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { fmtDate, fmtMoney } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Badge, Button, Card, CardHeader, Checkbox, Modal, PageHeader, ResourceView, Stat } from '@/shared/components';
import { brandApi } from '../api/client';
import type { BrandCreditsData, CreditPack } from '../api/types';

export default function Credits() {
  const r = useResource<BrandCreditsData | null>(brandApi.getCredits, null);
  const [selectedPack, setSelectedPack] = useState<CreditPack | null>(null);
  const [confirmPay, setConfirmPay] = useState(false);
  const [buying, setBuying] = useState(false);

  const buy = async () => {
    if (!selectedPack) return;
    setBuying(true);
    const updated = await brandApi.buyCredits(selectedPack.id);
    r.setData(updated);
    setBuying(false);
    setSelectedPack(null);
    setConfirmPay(false);
    toast.success(`Ai achiziționat pachetul ${selectedPack.name} (+${selectedPack.credits + selectedPack.bonus} credite).`);
  };

  return (
    <>
      <PageHeader
        title="Credite și achiziții"
        description="Soldul disponibil, pachetele de credite și costul transparent pentru fiecare acțiune din platformă."
      />

      <ResourceView {...r}>
        {r.data && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Stat label="Sold disponibil" value={`${r.data.balance} credite`} hint="Nu expiră timp de 12 luni" icon={<Coins size={20} />} />
              <Stat label="Consum luna aceasta" value={`${r.data.usedThisMonth} credite`} hint="Mesaje + generări AI Studio" />
              <Stat label="Incluse în abonament" value={`${r.data.monthlyIncluded} / lună`} hint="Se reîncarcă pe 1 ale lunii" />
            </div>

            <div>
              <h2 className="mb-4 text-h2 font-bold text-on-dark">Cumpără credite</h2>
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
                    <p className="text-h1 font-bold">{fmtMoney(pack.priceRon)} <span className="text-caption font-normal text-muted-light">+ TVA</span></p>
                    <p className="text-body text-muted-light">{pack.description}</p>
                    <div className="mt-auto pt-2">
                      <Button fullWidth variant={pack.popular ? 'primary' : 'secondary'} icon={<ShoppingCart size={18} aria-hidden />} onClick={() => { setSelectedPack(pack); setConfirmPay(false); }}>
                        Alege pachetul
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader title="Costuri transparente în credite" description="Știi dinainte câte credite consumă fiecare acțiune." />
                <ul className="divide-y divide-border-light">
                  {r.data.costs.map((c) => (
                    <li key={c.action} className="flex items-start justify-between gap-4 py-3">
                      <div>
                        <p className="font-semibold">{c.action}</p>
                        <p className="text-caption text-muted-light">{c.note}</p>
                      </div>
                      <Badge status="neutral" icon={false}>{c.credits} cr.</Badge>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card>
                <CardHeader title="Istoric mișcări credite" description="Ultimele achiziții și consumuri." />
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
        onClose={() => setSelectedPack(null)}
        title={selectedPack ? `Confirmă achiziția — ${selectedPack.name}` : 'Confirmă achiziția'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelectedPack(null)}>Anulează</Button>
            <Button disabled={!confirmPay} loading={buying} icon={<Check size={18} aria-hidden />} onClick={buy}>
              Plătește {selectedPack ? fmtMoney(selectedPack.priceRon) : ''}
            </Button>
          </>
        }
      >
        {selectedPack && (
          <div className="space-y-4">
            <dl className="space-y-2 rounded-control bg-surface-secondary p-4 text-body">
              <div className="flex justify-between"><dt className="text-muted-light">Pachet</dt><dd className="font-semibold">{selectedPack.name}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-light">Credite primite</dt><dd className="font-semibold">{selectedPack.credits + selectedPack.bonus} credite</dd></div>
              <div className="flex justify-between"><dt className="text-muted-light">Subtotal (fără TVA)</dt><dd className="font-semibold">{fmtMoney(selectedPack.priceRon)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-light">TVA (19%)</dt><dd className="font-semibold">{fmtMoney(Math.round(selectedPack.priceRon * 0.19))}</dd></div>
            </dl>
            <Checkbox
              label="Confirm autorizarea plății pe cardul companiei (•••• 4821) și emiterea facturii fiscale. (Mod demo — nu se face nicio plată reală.)"
              checked={confirmPay}
              onChange={(e) => setConfirmPay(e.target.checked)}
            />
          </div>
        )}
      </Modal>
    </>
  );
}
