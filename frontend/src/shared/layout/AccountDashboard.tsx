import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useSession } from '@/core/session';
import { CATEGORY_LABELS, PLATFORM_LABELS } from '@/features/public/shared/lib/labels';
import { Card, CardHeader, LinkButton, PageHeader } from '@/shared/components';

/** The same five steps as the landing story, mapped to the real routes of each role. */
const JOURNEY = {
  brand: [
    ['Descoperire', 'Găsește creatori după nișă, audiență și stil.', '/brand/discover'],
    ['Inteligență', 'Vezi cât de bine se potrivește fiecare creator.', '/brand/matching'],
    ['Identitate', 'Licențe clare pentru imagine și voce.', '/brand/licenses'],
    ['Creație', 'Generează scriptul, imaginile și reclama.', '/brand/ai-studio'],
    ['Livrare', 'Primește materialele aprobate de creator.', '/brand/creatives'],
  ],
  creator: [
    ['Profil', 'Prezintă-ți stilul, serviciile și tarifele.', '/creator/profile'],
    ['Inteligență', 'Înțelege-ți conținutul și audiența.', '/creator/content-analysis'],
    ['Identitate', 'Configurează imaginea și vocea tale.', '/creator/digital-twin'],
    ['Licențiere', 'Decizi unde, cât timp și cum se folosesc.', '/creator/licenses'],
    ['Aprobare', 'Nimic nu se publică fără acordul tău.', '/creator/approvals'],
  ],
} as const;

function Journey({ role }: { role: 'brand' | 'creator' }) {
  return (
    <section className="dash-journey" aria-label="Parcursul în platformă">
      <ol>
        {JOURNEY[role].map(([title, text, to], i) => (
          <li key={to} style={{ ['--i' as string]: i }}>
            <Link to={to}>
              <span className="dash-journey__n">0{i + 1}</span>
              <span className="dash-journey__t">{title}</span>
              <span className="dash-journey__d">{text}</span>
              <ArrowUpRight className="dash-journey__a" aria-hidden />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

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
      <PageHeader actions={
        <LinkButton tone="dark" to={profile.role === 'brand' ? '/brand/settings' : '/creator/profile'}>Editează profilul</LinkButton>
      } title={`Bună, ${name?.trim().split(/\s+/)[0] || 'bine ai venit'}!`}
        description={profile.role === 'brand' ? profile.companyName : '@' + profile.username} />
      <Journey role={profile.role} />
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

        </Card>
      </div>
    </>
  );
}
