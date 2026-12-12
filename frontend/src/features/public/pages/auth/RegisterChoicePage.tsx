import { Link } from 'react-router-dom'
import { ArrowRight, Building2, Check, Sparkles } from 'lucide-react'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'

const OPTIONS = [
  {
    to: '/register/brand', icon: Building2, title: 'Sunt brand sau agenție',
    text: 'Găsesc creatori, trimit mesaje și creez campanii sau reclame AI.',
    points: ['Căutare semantică și filtre avansate', 'Scoruri de compatibilitate', 'Plătești doar ce folosești'],
  },
  {
    to: '/register/creator', icon: Sparkles, title: 'Sunt creator de conținut',
    text: 'Primesc oferte de colaborare și câștig din licențierea imaginii și vocii.',
    points: ['Cont gratuit', 'Tu decizi ce categorii blochezi', 'Aprobi fiecare reclamă AI'],
  },
]

export default function RegisterChoicePage() {
  useDocumentTitle('Creează cont')
  return (
    <div className="w-full max-w-3xl">
      <h1 className="text-h1 text-center">Ce tip de cont vrei?</h1>
      <p className="mt-2 text-center text-ondark-muted">Poți schimba detaliile mai târziu, dar tipul contului rămâne același.</p>
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {OPTIONS.map((o) => (
          <li key={o.to}>
            <Link to={o.to} className="surface-light group flex h-full flex-col rounded-card border-2 border-transparent bg-surface p-6 text-onlight transition-colors hover:border-primary sm:p-8">
              <span className="flex h-12 w-12 items-center justify-center rounded-control bg-primary-light"><o.icon className="h-6 w-6" strokeWidth={1.75} aria-hidden /></span>
              <h2 className="text-h2 mt-5">{o.title}</h2>
              <p className="mt-2 text-[15px] text-onlight-muted">{o.text}</p>
              <ul className="mt-5 flex-1 space-y-2 text-[15px]">
                {o.points.map((p) => <li key={p} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />{p}</li>)}
              </ul>
              <span className="mt-6 inline-flex items-center gap-2 font-semibold">Continuă <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-center text-ondark-muted">Ai deja cont? <Link to="/login" className="font-semibold text-ondark underline underline-offset-4">Autentifică-te</Link></p>
    </div>
  )
}
