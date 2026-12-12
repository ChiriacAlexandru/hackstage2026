import { Coins } from 'lucide-react';
import { fmtDate } from '@/config/app';
import { useResource } from '@/shared/hooks/useResource';
import { Card, EmptyState, PageHeader, ResourceView, Stat } from '@/shared/components';
import { brandApi } from '../api/client';
export default function Credits() {
  const r = useResource(brandApi.getCredits, null);
  return (
    <>
      <PageHeader title="Credite" description="Soldul si istoricul contului companiei." />
      <ResourceView {...r}>
        {r.data && (
          <div className="space-y-6">
            <Stat
              label="Sold disponibil"
              value={`${r.data.balance} credite`}
              icon={<Coins size={20} />}
            />
            <Card>
              <h2 className="mb-4 text-h2">Istoric credite</h2>
              {!r.data.ledger.length ? (
                <EmptyState title="Nu exista tranzactii" />
              ) : (
                <ul>
                  {r.data.ledger.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-wrap justify-between gap-3 border-b border-border-light py-3"
                    >
                      <span>
                        {fmtDate(item.date)} ? {item.description}
                      </span>
                      <strong>
                        {item.delta > 0 ? '+' : ''}
                        {item.delta} credite
                      </strong>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <p role="status">Achizitia de credite nu este disponibila inca.</p>
          </div>
        )}
      </ResourceView>
    </>
  );
}
