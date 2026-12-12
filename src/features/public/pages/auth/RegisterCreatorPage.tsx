import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { CheckCircle2, Info, Loader2, XCircle } from 'lucide-react'
import { useSession } from '@/core/session'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { AuthCard } from '../../shared/components/layout'
import { Button, ButtonLink, Checkbox, DemoNotice, Input, Select, SuccessState } from '../../shared/components/ui'
import { FormError, PasswordInput, USERNAME_RE, isEmail, passwordIssues } from '../../features/auth'
import { ApiError, checkUsernameAvailable, registerCreator, type CreatorRegistration } from '../../api'
import { CATEGORY_LABELS, PLATFORM_LABELS } from '../../shared/lib/labels'
import { APP_NAME } from '@/config/app'

type Errors = Partial<Record<keyof CreatorRegistration, string>>
type Availability = 'idle' | 'checking' | 'available' | 'taken'

export default function RegisterCreatorPage() {
  useDocumentTitle('Cont de creator')
  const { loginAsCreator } = useSession()
  const [form, setForm] = useState<CreatorRegistration>({ displayName: '', username: '', email: '', password: '', mainPlatform: '', category: '', acceptTerms: false, isAdult: false })
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string>()
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [availability, setAvailability] = useState<Availability>('idle')
  const set = <K extends keyof CreatorRegistration>(k: K, v: CreatorRegistration[K]) => setForm((f) => ({ ...f, [k]: v }))

  // Verificare disponibilitate username, cu debounce
  useEffect(() => {
    const u = form.username
    if (!USERNAME_RE.test(u)) { setAvailability('idle'); return }
    setAvailability('checking')
    let cancelled = false
    const t = setTimeout(() => checkUsernameAvailable(u).then((ok) => !cancelled && setAvailability(ok ? 'available' : 'taken')), 400)
    return () => { cancelled = true; clearTimeout(t) }
  }, [form.username])

  function validate(): Errors {
    const e: Errors = {}
    if (form.displayName.trim().length < 2) e.displayName = 'Introdu numele afișat.'
    if (!USERNAME_RE.test(form.username)) e.username = '3–24 caractere: litere mici, cifre, punct sau underscore.'
    else if (availability === 'taken') e.username = 'Acest nume de utilizator este deja folosit.'
    if (!isEmail(form.email)) e.email = 'Introdu o adresă de email validă.'
    const p = passwordIssues(form.password); if (p) e.password = p
    if (!form.mainPlatform) e.mainPlatform = 'Alege platforma principală.'
    if (!form.category) e.category = 'Alege categoria principală.'
    if (!form.isAdult) e.isAdult = 'Trebuie să ai cel puțin 18 ani pentru a încheia contracte de colaborare.'
    if (!form.acceptTerms) e.acceptTerms = 'Trebuie să accepți termenii pentru a continua.'
    return e
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault()
    const e = validate()
    setErrors(e); setFormError(undefined)
    if (Object.keys(e).length) { document.getElementById(`creator-${Object.keys(e)[0]}`)?.focus(); return }
    setLoading(true)
    try { await registerCreator(form); loginAsCreator(form.email, form.displayName); setDone(true); toast.success('Contul de creator a fost creat!') }
    catch (err) {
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
        title="Cont de creator creat"
        description={`Profilul tău va fi disponibil la /@${form.username} după ce finalizezi onboarding-ul și conectezi conturile sociale. (Demo: nu s-a creat un cont real.)`}
        action={<ButtonLink to="/creator/onboarding">Începe onboarding-ul</ButtonLink>}
      />
    )
  }

  const usernameHint =
    availability === 'checking' ? <span className="inline-flex items-center gap-1"><Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />Verificăm disponibilitatea…</span>
    : availability === 'available' ? <span className="inline-flex items-center gap-1 font-semibold text-success"><CheckCircle2 className="h-3.5 w-3.5" aria-hidden />Disponibil</span>
    : availability === 'taken' ? <span className="inline-flex items-center gap-1 font-semibold text-error"><XCircle className="h-3.5 w-3.5" aria-hidden />Deja folosit</span>
    : 'Litere mici, cifre, punct sau underscore.'

  return (
    <AuthCard wide title="Creează cont de creator" subtitle={<>Ești brand? <Link to="/register/brand" className="font-semibold text-onlight underline underline-offset-4">Înregistrează-te ca brand</Link></>}>
      <FormError message={formError} />
      <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2">
        <Input id="creator-displayName" label="Nume afișat" autoComplete="name" value={form.displayName} onChange={(e) => set('displayName', e.target.value)} error={errors.displayName} required />
        <div>
          <Input id="creator-username" label="Nume de utilizator" autoComplete="username" value={form.username} onChange={(e) => set('username', e.target.value.toLowerCase())} error={errors.username} required />
          {!errors.username && <p className="mt-1.5 text-caption text-onlight-muted" aria-live="polite">{usernameHint}</p>}
        </div>
        <div className="sm:col-span-2">
          <Input id="creator-email" label="Email" type="email" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} error={errors.email} required />
        </div>
        <div className="sm:col-span-2">
          <PasswordInput id="creator-password" label="Parolă" autoComplete="new-password" showStrength value={form.password} onChange={(e) => set('password', e.target.value)} error={errors.password} hint="Minimum 8 caractere, cu litere și cifre." required />
        </div>
        <Select id="creator-mainPlatform" label="Platforma principală" placeholder="Alege" value={form.mainPlatform} onChange={(e) => set('mainPlatform', e.target.value)} error={errors.mainPlatform} required options={Object.entries(PLATFORM_LABELS).map(([value, label]) => ({ value, label }))} />
        <Select id="creator-category" label="Categoria principală" placeholder="Alege" value={form.category} onChange={(e) => set('category', e.target.value)} error={errors.category} required options={Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }))} />

        <div className="sm:col-span-2">
          <p className="flex items-start gap-2 rounded-control bg-surface-soft px-4 py-3 text-[15px]">
            <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            <span>Crearea contului <strong>nu</strong> activează licențierea imaginii sau vocii. Acordul pentru reclame AI se dă separat, din dashboard, cu durată, canale, teritoriu și categorii blocate alese de tine.</span>
          </p>
        </div>

        <div className="space-y-1 sm:col-span-2">
          <Checkbox id="creator-isAdult" checked={form.isAdult} onChange={(e) => set('isAdult', e.target.checked)} error={errors.isAdult} label="Confirm că am cel puțin 18 ani *" />
          <Checkbox id="creator-acceptTerms" checked={form.acceptTerms} onChange={(e) => set('acceptTerms', e.target.checked)} error={errors.acceptTerms}
            label={<>Accept <Link to="/legal#termeni" className="font-semibold underline">Termenii</Link> și <Link to="/legal#confidentialitate" className="font-semibold underline">Politica de confidențialitate</Link> {APP_NAME} *</>} />
        </div>
        <div className="space-y-4 sm:col-span-2">
          <Button type="submit" fullWidth size="lg" loading={loading}>Creează cont de creator</Button>
          <DemoNotice>Mod demo: nu se creează un cont real. Încearcă username-ul „andreea.glow” ca să vezi „deja folosit”.</DemoNotice>
        </div>
      </form>
    </AuthCard>
  )
}
