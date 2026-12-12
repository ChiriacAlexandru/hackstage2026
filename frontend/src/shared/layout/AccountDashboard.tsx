import { useSession } from '@/core/session';
import { USE_MOCK } from '@/config/app';
import { CATEGORY_LABELS, PLATFORM_LABELS } from '@/features/public/shared/lib/labels';
import { Card, CardHeader, LinkButton, PageHeader } from '@/shared/components';

export default function AccountDashboard() {
  const { session, refresh } = useSession();
  const profile = session.profile;
  if (!profile || profile.role !== session.role) {
    return <p role="alert">Profilul nu este disponibil. <button onClick={() => void refresh()}>Reîncearcă</button></p>;
  }

  const name = profile.role === 'brand' ? profile.contactName : session.displayName;
  const details = profile.role === 'brand'
    ? [
        ['Companie', profile.companyName],
        ['Persoană de contact', profile.contactName],
        ['Industrie', profile.industry],
        ['Site web', profile.website || 'Nespecificat'],
      ]
    : [
        ['Nume afișat', session.displayName],
        ['Nume de utilizator', '@' + profile.username],
        ['Platformă principală', PLATFORM_LABELS[profile.mainPlatform as keyof typeof PLATFORM_LABELS] ?? profile.mainPlatform],
        ['Categorie', CATEGORY_LABELS[profile.category as keyof typeof CATEGORY_LABELS] ?? profile.category],
      ];

  return (
    <>
      <PageHeader demo={false} actions={
        <LinkButton tone="dark" to={profile.role === 'brand' ? '/brand/settings' : '/creator/profile'}>Editează profilul</LinkButton>
      } title={`Bună, ${name?.trim().split(/\s+/)[0] || 'bine ai venit'}!`}
        description={profile.role === 'brand' ? profile.companyName : '@' + profile.username} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2">
          <CardHeader title={profile.role === 'brand' ? 'Datele companiei' : 'Profilul de creator'} />
          <dl className="grid gap-5 sm:grid-cols-2">
            {details.map(([label, value]) => (
              <div key={label} className="min-w-0 border-t border-border-light pt-3">
                <dt className="text-caption text-muted-light">{label}</dt>
                <dd className="mt-1 break-words font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card className="min-w-0">
          <CardHeader title="Contul meu" />
          <p className="break-words font-semibold">{session.email}</p>
          <p className="mt-1 text-caption text-muted-light">{session.emailVerified ? 'Email confirmat' : 'Email neconfirmat'}</p>
          {USE_MOCK && (
            <div className="mt-5 space-y-3 border-t border-border-light pt-4">
              <p className="text-caption text-muted-light">Campaniile și statisticile folosesc date demonstrative. Activitatea simulată nu se salvează în cont.</p>
              <LinkButton to={`/${profile.role}/dashboard/demo`} variant="secondary">Vezi exemplul demo</LinkButton>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
