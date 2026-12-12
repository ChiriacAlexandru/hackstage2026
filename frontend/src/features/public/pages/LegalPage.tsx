import { AlertTriangle } from 'lucide-react'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { PageHeader } from '../shared/components/layout'
import { APP_NAME } from '@/config/app'

const SECTIONS: { id: string; title: string; body: string[] }[] = [
  { id: 'termeni', title: '1. Termeni de utilizare', body: [
    `${APP_NAME} este un marketplace care pune în legătură branduri și creatori de conținut. Platforma nu este parte la contractele de colaborare dintre utilizatori, ci intermediază comunicarea, plata și licențierea.`,
    'Conturile sunt personale. Utilizatorii trebuie să aibă cel puțin 18 ani și să furnizeze informații corecte. Ne rezervăm dreptul de a suspenda conturile care încalcă acești termeni.',
    'Creditele se folosesc pentru inițierea conversațiilor și pentru acțiuni marcate explicit în aplicație. Costul fiecărei acțiuni este afișat înainte de confirmare.',
  ] },
  { id: 'licentiere-ai', title: '2. Licențierea imaginii și vocii (reclame AI)', body: [
    'Folosirea imaginii sau vocii unui creator în reclame generate cu AI este posibilă doar pe baza unui consimțământ separat, explicit și specific, acordat de creator din contul său.',
    'Licența definește: durata, canalele de distribuție, teritoriul, categoriile de produse permise și blocate. Creatorul aprobă fiecare material înainte de folosire; materialele neaprobate nu pot fi publicate.',
    'Toate reclamele generate cu AI sunt marcate vizibil ca atare. Creatorul își poate retrage consimțământul oricând pentru materialele viitoare.',
    'Este interzisă folosirea platformei pentru a crea conținut înșelător, defăimător sau care asociază creatorul cu categorii pe care le-a blocat.',
  ] },
  { id: 'confidentialitate', title: '3. Politica de confidențialitate', body: [
    'Prelucrăm datele conform Regulamentului (UE) 2016/679 (GDPR). Categorii de date: date de cont, conținut public de pe conturile sociale conectate, statistici agregate de audiență și, doar cu consimțământ, date biometrice de imagine și voce necesare pentru reclame AI.',
    'Scopuri: funcționarea marketplace-ului, potrivirea brand–creator, procesarea plăților, prevenirea fraudei și, cu acord separat, generarea reclamelor AI.',
    'Ai dreptul de acces, rectificare, ștergere, restricționare, portabilitate și opoziție, precum și dreptul de a depune plângere la ANSPDCP.',
  ] },
  { id: 'cookies', title: '4. Cookie-uri', body: [
    'Folosim cookie-uri strict necesare pentru autentificare și securitate. Cookie-urile de analiză sau marketing se activează doar cu acordul tău.',
  ] },
  { id: 'plati', title: '5. Plăți, comisioane și rambursări', body: [
    'Plățile pentru colaborări sunt ținute în escrow până la livrare sau aprobare. Comisioanele platformei sunt afișate înainte de plată, pe pagina de prețuri și în fiecare comandă.',
    'Creditele pentru conversațiile la care creatorul nu răspunde în 7 zile se returnează automat.',
  ] },
]

export default function LegalPage() {
  useDocumentTitle('Termeni și confidențialitate')
  return (
    <>
      <PageHeader eyebrow="Legal" title="Termeni și confidențialitate" description="Ultima actualizare: proiect pentru prototip." />
      <div className="container-page grid gap-10 pb-20 lg:grid-cols-[260px_1fr]">
        <nav aria-label="Cuprins" className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ondark-muted">Cuprins</h2>
          <ul className="mt-3 space-y-1">
            {SECTIONS.map((s) => <li key={s.id}><a href={`#${s.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView(); document.getElementById(s.id)?.focus() }} className="inline-flex min-h-10 items-center text-[15px] text-ondark hover:text-primary">{s.title}</a></li>)}
          </ul>
        </nav>
        <article className="surface-light min-w-0 rounded-card bg-surface p-6 text-onlight sm:p-10">
          <p className="mb-8 flex items-start gap-2 rounded-control border border-warning bg-surface-soft px-4 py-3 text-[15px] text-warning" role="note">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            <span><strong>Șablon pentru prototip.</strong> Textul nu este consultanță juridică și trebuie revizuit de un avocat înainte de lansare.</span>
          </p>
          <div className="space-y-10">
            {SECTIONS.map((s) => (
              <section key={s.id} id={s.id} tabIndex={-1} aria-labelledby={`${s.id}-h`} className="scroll-mt-24 focus:outline-none">
                <h2 id={`${s.id}-h`} className="text-h2">{s.title}</h2>
                <div className="mt-3 max-w-prose space-y-3 text-[15px] leading-relaxed">{s.body.map((p, i) => <p key={i}>{p}</p>)}</div>
              </section>
            ))}
          </div>
        </article>
      </div>
    </>
  )
}
