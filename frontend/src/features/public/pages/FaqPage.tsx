import { useMemo, useState } from 'react'
import { Mail, Search } from 'lucide-react'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { PageHeader } from '../shared/components/layout'
import { ButtonLink, AccordionItem, Card, EmptyState, Input } from '../shared/components/ui'
import { normalizeText } from '../shared/lib/text'

const FAQ: { group: string; items: { q: string; a: string }[] }[] = [
  { group: 'Pentru branduri', items: [
    { q: 'De ce trebuie să cumpăr credite ca să trimit mesaje?', a: 'Creditele filtrează mesajele, ca să ajungă la creatori doar solicitări reale de colaborare, nu spam sau mesaje de la fani. Costul e afișat înainte de trimitere, iar dacă creatorul nu răspunde în 7 zile creditele se returnează.' },
    { q: 'Ce înseamnă scorul de compatibilitate?', a: 'Este o estimare AI care combină potrivirea conținutului cu produsul tău, audiența, engagement-ul și siguranța pentru brand. Te ajută să compari creatorii, dar nu garantează rezultatele campaniei. Când nu avem date suficiente, nu afișăm scor.' },
    { q: 'Cum funcționează reclamele generate cu AI?', a: 'Dacă un creator a activat licențierea, poți genera o reclamă cu imaginea și vocea lui, în limitele licenței (durată, canale, teritoriu). Creatorul aprobă fiecare material înainte să poată fi folosit, iar reclama e marcată ca generată cu AI.' },
    { q: 'Pot căuta creatori fără cont?', a: 'Da. Marketplace-ul, căutarea și profilurile publice sunt disponibile fără cont. Ai nevoie de cont de brand ca să trimiți mesaje sau să comanzi.' },
  ] },
  { group: 'Pentru creatori', items: [
    { q: 'Este gratuit contul de creator?', a: 'Da. Platforma reține un comision doar din ce câștigi: colaborări, licențe și mesaje plătite.' },
    { q: 'Pot bloca anumite tipuri de reclame?', a: 'Da. Alegi categoriile pe care nu le promovezi (de exemplu jocuri de noroc, alcool sau crypto). Brandurile din acele categorii nu pot genera reclame cu imaginea ta și nu te văd în rezultatele lor filtrate.' },
    { q: 'Îmi pot retrage acordul pentru folosirea imaginii?', a: 'Da, oricând, pentru materialele viitoare. Licențele deja aprobate rămân valabile până la expirarea perioadei agreate.' },
    { q: 'Ce date analizează AI-ul?', a: 'Conținutul public de pe conturile conectate (imagini, video, text), profilul vocii doar dacă activezi licențierea vocii, și statistici agregate de audiență. Detaliile sunt în Politica de confidențialitate.' },
  ] },
  { group: 'Plăți și cont', items: [
    { q: 'Cum se fac plățile pentru colaborări?', a: 'Brandul plătește în avans, suma e ținută în escrow, iar creatorul o primește după livrare sau aprobarea reclamei, minus comisionul platformei.' },
    { q: 'Am uitat parola. Ce fac?', a: 'Folosește pagina „Resetare parolă”. Primești un link valabil 60 de minute.' },
  ] },
]

export default function FaqPage() {
  useDocumentTitle('Întrebări frecvente')
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => {
    const q = normalizeText(query)
    if (!q) return FAQ
    return FAQ.map((g) => ({ ...g, items: g.items.filter((i) => normalizeText(i.q + ' ' + i.a).includes(q)) })).filter((g) => g.items.length)
  }, [query])

  return (
    <>
      <PageHeader eyebrow="Ajutor" title="Întrebări frecvente" description="Răspunsuri despre credite, scoruri AI, licențiere și plăți.">
        <div className="surface-light mt-8 max-w-xl rounded-card bg-surface p-4">
          <Input label="Caută în întrebări" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ex.: credite, licență, parolă" rightSlot={<Search className="mr-4 h-5 w-5 text-onlight-muted" aria-hidden />} />
        </div>
      </PageHeader>
      <div className="container-page grid gap-8 pb-20 lg:grid-cols-[1fr_320px]">
        <div className="space-y-8" aria-live="polite">
          {filtered.length === 0 && <EmptyState title="Nicio întrebare găsită" description={`Nu avem răspunsuri pentru „${query}”. Scrie-ne și revenim noi.`} />}
          {filtered.map((g) => (
            <section key={g.group} aria-labelledby={`g-${g.group}`}>
              <h2 id={`g-${g.group}`} className="text-h2 mb-4">{g.group}</h2>
              <Card className="py-1 sm:py-1">{g.items.map((i) => <AccordionItem key={i.q} question={i.q}>{i.a}</AccordionItem>)}</Card>
            </section>
          ))}
        </div>
        <aside id="contact" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start">
          <Card>
            <h2 className="flex items-center gap-2 text-h3"><Mail className="h-5 w-5" aria-hidden />Nu ai găsit răspunsul?</h2>
            <p className="mt-2 text-[15px] text-onlight-muted">Echipa de suport răspunde în zilele lucrătoare.</p>
            <p className="mt-4 rounded-control bg-surface-soft px-4 py-3 text-[15px] font-semibold">suport@marketplace.demo</p>
            <ButtonLink to="/contact" variant="dark" fullWidth className="mt-4">Deschide formularul de contact</ButtonLink>
          </Card>
        </aside>
      </div>
    </>
  )
}
