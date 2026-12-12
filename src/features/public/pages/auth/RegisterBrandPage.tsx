import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { useSession } from '@/core/session'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { AuthCard } from '../../shared/components/layout'
import { Button, ButtonLink, Checkbox, DemoNotice, Input, Select, SuccessState } from '../../shared/components/ui'
import { FormError, PasswordInput, isEmail, passwordIssues } from '../../features/auth'
import { ApiError, registerBrand, type BrandRegistration } from '../../api'

const INDUSTRIES = ['Cosmetice & îngrijire', 'Modă', 'Alimente & băuturi', 'Tech & electronice', 'Sport', 'Turism', 'Servicii financiare', 'Educație', 'Retail / e-commerce', 'Altă industrie']

type Errors = Partial<Record<keyof BrandRegistration, string>>

export default function RegisterBrandPage() {
  useDocumentTitle('Cont de brand')
  const { loginAsBrand } = useSession()
  const [form, setForm] = useState<BrandRegistration>({ companyName: '', contactName: '', email: '', password: '', industry: '', website: '', acceptTerms: false, marketing: false })
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string>()
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const set = <K extends keyof BrandRegistration>(k: K, v: BrandRegistration[K]) => setForm((f) => ({ ...f, [k]: v }))

  function validate(): Errors {
    const e: Errors = {}
    if (form.companyName.trim().length < 2) e.companyName = 'Introdu numele companiei.'
    if (form.contactName.trim().length < 2) e.contactName = 'Introdu numele persoanei de contact.'
    if (!isEmail(form.email)) e.email = 'Introdu un email de lucru valid.'
    const p = passwordIssues(form.password); if (p) e.password = p
    if (!form.industry) e.industry = 'Alege industria.'
    if (form.website && !/^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(form.website)) e.website = 'Adresa site-ului nu pare validă.'
    if (!form.acceptTerms) e.acceptTerms = 'Trebuie să accepți termenii pentru a continua.'
    return e
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault()
    const e = validate()
    setErrors(e); setFormError(undefined)
    if (Object.keys(e).length) {
      document.getElementById(`brand-${Object.keys(e)[0]}`)?.focus()
      return
    }
    setLoading(true)
    try {
      await registerBrand(form)
      loginAsBrand(form.email, form.companyName)
      setDone(true)
      toast.success('Contul de brand a fost creat!')
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) setErrors(err.fieldErrors as Errors)
      const message = err instanceof ApiError ? err.message : 'Nu am putut crea contul. Încearcă din nou.'
      setFormError(message)
      toast.error(message)
    } finally { setLoading(false) }
  }

  if (done) {
    return (
      <SuccessState
        className="w-full max-w-md"
        title="Cont de brand creat"
        description={`Ți-am trimis un email de confirmare la ${form.email}. Poți continua acum cu configurarea companiei. (Demo: nu se trimite niciun email real.)`}
        action={<ButtonLink to="/brand/onboarding">Configurează profilul brandului</ButtonLink>}
      />
    )
  }

  return (
    <AuthCard wide title="Creează cont de brand" subtitle={<>Ești creator? <Link to="/register/creator" className="font-semibold text-onlight underline underline-offset-4">Înregistrează-te ca creator</Link></>}>
      <FormError message={formError} />
      <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
        <Input id="brand-companyName" label="Nume companie" autoComplete="organization" value={form.companyName} onChange={(e) => set('companyName', e.target.value)} error={errors.companyName} required />
        <Input id="brand-contactName" label="Persoană de contact" autoComplete="name" value={form.contactName} onChange={(e) => set('contactName', e.target.value)} error={errors.contactName} required />
        <Input id="brand-email" label="Email de lucru" type="email" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} error={errors.email} required />
        <Select id="brand-industry" label="Industrie" placeholder="Alege industria" value={form.industry} onChange={(e) => set('industry', e.target.value)} error={errors.industry} required options={INDUSTRIES.map((i) => ({ value: i, label: i }))} />
        <div className="sm:col-span-2">
          <PasswordInput id="brand-password" label="Parolă" autoComplete="new-password" showStrength value={form.password} onChange={(e) => set('password', e.target.value)} error={errors.password} hint="Minimum 8 caractere, cu litere și cifre." required />
        </div>
        <div className="sm:col-span-2">
          <Input id="brand-website" label="Site web (opțional)" type="url" inputMode="url" placeholder="exemplu.ro" value={form.website} onChange={(e) => set('website', e.target.value)} error={errors.website} />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Checkbox id="brand-acceptTerms" checked={form.acceptTerms} onChange={(e) => set('acceptTerms', e.target.checked)} error={errors.acceptTerms}
            label={<>Accept <Link to="/legal#termeni" className="font-semibold underline">Termenii</Link> și <Link to="/legal#confidentialitate" className="font-semibold underline">Politica de confidențialitate</Link> *</>} />
          <Checkbox checked={form.marketing} onChange={(e) => set('marketing', e.target.checked)} label="Vreau noutăți despre platformă (opțional)" />
        </div>
        <div className="space-y-4 sm:col-span-2">
          <Button type="submit" fullWidth size="lg" loading={loading}>Creează cont de brand</Button>
          <DemoNotice>Mod demo: nu se creează un cont real. Emailul „…@exista.ro” arată eroarea de email deja folosit.</DemoNotice>
        </div>
      </form>
    </AuthCard>
  )
}
