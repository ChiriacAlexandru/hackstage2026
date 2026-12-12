import { useState } from 'react'
import { Ban, CheckCircle2, Coins, FileSignature, MessageCircle, Search, ShieldCheck, Sparkles, UserPlus, Wallet, Wand2 } from 'lucide-react'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { PageHeader } from '../shared/components/layout'
import { ButtonLink, Tabs } from '../shared/components/ui'

type Audience = 'brand' | 'creator'

const STEPS: Record<Audience, { icon: typeof Search; title: string; text: string }[]> = {
  brand: [
    { icon: Search, title: 'Descrii produsul și publicul', text: 'Scrii liber ce vinzi și cui. Căutarea semantică și filtrele avansate (audiență, engagement, buget, categorie) restrâng lista.' },
    { icon: Sparkles, title: 'Compari creatorii', text: 'Vezi statistici pe platforme, audiența reală și un scor de compatibilitate explicat. Scorul e o estimare, nu o garanție.' },
    { icon: Coins, title: 'Contactezi cu credite', text: 'Costul în credite e afișat înainte. Creditele asigură că mesajele vin de la clienți reali.' },
    { icon: FileSignature, title: 'Alegi tipul colaborării', text: 'Colaborare clasică (creatorul filmează) sau reclamă AI generată cu imaginea și vocea lui, în limitele licenței.' },
    { icon: CheckCircle2, title: 'Aprobare și publicare', text: 'Reclamele AI ajung la creator pentru aprobare. Doar materialele aprobate devin disponibile, marcate „Generat cu AI”.' },
  ],
  creator: [
    { icon: UserPlus, title: 'Îți creezi profilul', text: 'Conectezi conturile sociale. Analiza AI îți extrage temele, tonul și datele de audiență.' },
    { icon: Ban, title: 'Setezi limitele', text: 'Blochezi categoriile pe care nu le promovezi (ex.: jocuri de noroc). Nimeni nu poate genera astfel de reclame cu tine.' },
    { icon: Wand2, title: 'Activezi licențierea (opțional)', text: 'Consimțământ separat pentru imagine și voce, cu durată, canale și teritoriu alese de tine. Îl poți retrage oricând pentru viitor.' },
    { icon: MessageCircle, title: 'Primești oferte reale', text: 'Brandurile plătesc credite ca să te contacteze, iar tu primești o parte din ele.' },
    { icon: Wallet, title: 'Aprobi și încasezi', text: 'Aprobi sau respingi fiecare reclamă AI. Încasezi din colaborări și licențe, fără să filmezi fiecare material.' },
  ],
}

export default function HowItWorksPage() {
  useDocumentTitle('Cum funcționează')
  const [tab, setTab] = useState<Audience>('brand')
  return (
    <>
      <PageHeader eyebrow="Cum funcționează" title="Tot procesul de influencer marketing, automatizat" description="De la găsirea creatorului potrivit până la producția reclamei, cu acordul creatorului la fiecare pas." />
      <div className="container-page pb-20">
        <Tabs label="Alege perspectiva" value={tab} onChange={setTab} tabs={[{ id: 'brand', label: 'Pentru branduri' }, { id: 'creator', label: 'Pentru creatori' }]} />
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} tabIndex={0} className="mt-10">
          <ol className="relative space-y-6 border-l-2 border-line-dark pl-8 sm:pl-10">
            {STEPS[tab].map((s, i) => (
              <li key={s.title} className="relative">
                <span className="absolute -left-[49px] flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-onlight sm:-left-[57px]" aria-hidden>{i + 1}</span>
                <div className="surface-light rounded-card bg-surface p-5 text-onlight sm:p-6">
                  <h2 className="flex items-center gap-2 text-h3"><s.icon className="h-5 w-5" strokeWidth={1.75} aria-hidden /><span className="sr-only">Pasul {i + 1}: </span>{s.title}</h2>
                  <p className="mt-2 text-[15px] text-onlight-muted">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to={tab === 'brand' ? '/register/brand' : '/register/creator'} variant="light" size="lg">{tab === 'brand' ? 'Creează cont de brand' : 'Creează cont de creator'}</ButtonLink>
            <ButtonLink to={tab === 'brand' ? '/explore' : '/pricing'} variant="outlineDark" size="lg">{tab === 'brand' ? 'Explorează creatori' : 'Vezi cum câștigi'}</ButtonLink>
          </div>
        </div>

        <section className="mt-20 grid gap-4 md:grid-cols-3" aria-label="Garanții">
          {[
            { icon: ShieldCheck, title: 'Consimțământ explicit', text: 'Licența de imagine și voce e separată de cont și poate fi retrasă.' },
            { icon: Wand2, title: 'Reclame AI marcate', text: 'Orice material generat cu AI e etichetat vizibil.' },
            { icon: Coins, title: 'Costuri transparente', text: 'Credite și comisioane afișate înainte de orice plată.' },
          ].map((g) => (
            <div key={g.title} className="rounded-card border border-line-dark p-6">
              <g.icon className="h-6 w-6 text-primary" strokeWidth={1.75} aria-hidden />
              <h2 className="mt-3 text-h3">{g.title}</h2>
              <p className="mt-1 text-ondark-muted">{g.text}</p>
            </div>
          ))}
        </section>
      </div>
    </>
  )
}
