import { Check, Coins, Info, Percent } from 'lucide-react'
import { useSession } from '@/core/session'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { PageHeader } from '../shared/components/layout'
import { ButtonLink, Card, DemoNotice } from '../shared/components/ui'
import { COMMISSIONS, CREATOR_PLAN, CREDIT_COSTS, CREDIT_PACKS } from '@/config/pricing'
import { formatPrice } from '../shared/lib/format'
import { cn } from '@/shared/components/cn'

export default function PricingPage() {
  useDocumentTitle('Prețuri și comisioane')
  const { session } = useSession()
  const packCtaTo = session.role === 'brand' ? '/brand/credits' : '/register/brand'
  return (
    <>
      <PageHeader eyebrow="Prețuri" title="Plătești doar ce folosești" description="Fără abonament obligatoriu. Brandurile cumpără credite pentru mesaje și plătesc comision doar la colaborările încheiate. Pentru creatori, contul e gratuit." />
      <div className="container-page space-y-16 pb-20">
        <div className="max-w-3xl"><DemoNotice>Valorile de pe această pagină sunt propuneri pentru prototip și nu reprezintă o ofertă comercială.</DemoNotice></div>

        <section aria-labelledby="credits-title">
          <h2 id="credits-title" className="text-h1 flex items-center gap-3"><Coins className="h-7 w-7 text-primary" aria-hidden />Pachete de credite pentru branduri</h2>
          <p className="mt-2 max-w-2xl text-ondark-muted">Creditele filtrează mesajele, ca să ajungă la creatori doar solicitări reale. Nu expiră timp de 12 luni.</p>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {CREDIT_PACKS.map((p) => (
              <li key={p.id}>
                <Card className={cn('relative flex h-full flex-col', p.popular && 'border-2 border-primary')}>
                  {p.popular && <span className="absolute -top-3 left-6 rounded-full bg-primary px-3 py-1 text-caption font-semibold text-onlight">Recomandat</span>}
                  <h3 className="text-h3">{p.name}</h3>
                  <p className="mt-1 text-caption text-onlight-muted">{p.note}</p>
                  <p className="mt-5"><span className="text-[40px] font-bold leading-none">{formatPrice(p.priceRon)}</span></p>
                  <p className="mt-2 text-[15px]"><strong>{p.credits + p.bonus} credite</strong>{p.bonus > 0 ? ` (${p.credits} + ${p.bonus} bonus)` : ''} · {(p.priceRon / (p.credits + p.bonus)).toFixed(2).replace('.', ',')} RON / credit</p>
                  <p className="mt-1 text-caption text-onlight-muted">≈ {Math.floor((p.credits + p.bonus) / 5)} conversații noi</p>
                  <div className="mt-auto pt-6"><ButtonLink to={packCtaTo} variant={p.popular ? 'dark' : 'outlineLight'} fullWidth>{session.role === 'brand' ? `Cumpără ${p.name}` : `Alege ${p.name}`}</ButtonLink></div>
                </Card>
              </li>
            ))}
          </ul>

          <Card className="mt-6">
            <h3 className="text-h3">Ce costă creditele</h3>
            <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Tabel costuri în credite">
              <table className="w-full min-w-[420px] text-left text-[15px]">
                <caption className="sr-only">Costul acțiunilor în credite</caption>
                <thead><tr className="border-b border-line-light text-caption text-onlight-muted"><th scope="col" className="py-2 font-medium">Acțiune</th><th scope="col" className="py-2 text-right font-medium">Credite</th></tr></thead>
                <tbody>
                  {CREDIT_COSTS.map((c) => (
                    <tr key={c.action} className="border-b border-line-light last:border-0"><td className="py-3">{c.action}</td><td className="py-3 text-right font-semibold">{c.credits === 0 ? 'Gratuit' : c.credits}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 flex items-start gap-2 text-caption text-onlight-muted"><Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />Costul e afișat și confirmat înainte de fiecare acțiune. Dacă creatorul nu răspunde în 7 zile, creditele de inițiere se returnează.</p>
          </Card>
        </section>

        <section aria-labelledby="comm-title">
          <h2 id="comm-title" className="text-h1 flex items-center gap-3"><Percent className="h-7 w-7 text-primary" aria-hidden />Comisioane</h2>
          <p className="mt-2 max-w-2xl text-ondark-muted">Așa se finanțează platforma. Comisionul e afișat transparent înainte de orice plată.</p>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {COMMISSIONS.map((c) => (
              <li key={c.label}><Card className="h-full">
                <p className="text-[40px] font-bold leading-none">{c.value}</p>
                <h3 className="mt-3 text-[17px] font-semibold">{c.label}</h3>
                <p className="mt-1 text-[15px] text-onlight-muted">{c.who}</p>
                <p className="mt-3 text-caption text-onlight-muted">{c.detail}</p>
              </Card></li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="creator-title" className="grid items-center gap-8 rounded-card bg-canvas-soft p-6 sm:p-10 lg:grid-cols-2">
          <div>
            <h2 id="creator-title" className="text-h1">Pentru creatori: gratuit</h2>
            <p className="mt-3 text-ondark-muted">Câștigi din colaborări, licențiere și mesaje plătite. Platforma reține comisionul doar din ce câștigi.</p>
            <ButtonLink to="/register/creator" variant="accent" size="lg" className="mt-6">Creează profil de creator</ButtonLink>
          </div>
          <ul className="space-y-3">
            {CREATOR_PLAN.features.map((f) => <li key={f} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />{f}</li>)}
          </ul>
        </section>

        <section className="text-center">
          <h2 className="text-h2">Ai nevoie de un volum mare sau de facturare personalizată?</h2>
          <p className="mt-2 text-ondark-muted">Agențiile pot primi condiții personalizate.</p>
          <ButtonLink to="/contact" variant="outlineDark" className="mt-5">Contactează-ne</ButtonLink>
        </section>
      </div>
    </>
  )
}

