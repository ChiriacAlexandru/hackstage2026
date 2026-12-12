import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, MailCheck } from 'lucide-react'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { AuthCard } from '../../shared/components/layout'
import { Button, ButtonLink, Input } from '../../shared/components/ui'
import { FormError, isEmail } from '../../features/auth'
import { requestPasswordReset } from '../../api'

export default function ForgotPasswordPage() {
  useDocumentTitle('Resetare parolă')
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string>()
  const [formError, setFormError] = useState<string>()
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError(undefined)
    if (!isEmail(email)) { setError('Introdu o adresă de email validă.'); return }
    setError(undefined); setLoading(true)
    try { await requestPasswordReset(email); setSent(true) }
    catch { setFormError('Nu am putut trimite emailul. Încearcă din nou.') }
    finally { setLoading(false) }
  }

  if (sent) {
    return (
      <AuthCard title="Verifică emailul">
        <div className="flex gap-3" role="status">
          <MailCheck className="h-6 w-6 shrink-0 text-success" aria-hidden />
          <p className="text-[15px]">Dacă există un cont pentru <strong>{email}</strong>, vei primi în câteva minute un link de resetare valabil 60 de minute. Verifică și folderul Spam.</p>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <ButtonLink to="/reset-password?token=demo-60m" variant="dark">Deschide linkul de resetare (demo)</ButtonLink>
          <ButtonLink to="/login" variant="outlineLight">Înapoi la autentificare</ButtonLink>
          <Button variant="ghostLight" onClick={() => setSent(false)}>Retrimite</Button>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Ai uitat parola?" subtitle="Introdu emailul contului și îți trimitem un link de resetare.">
      <FormError message={formError} />
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Input label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} required />
        <Button type="submit" fullWidth size="lg" loading={loading}>Trimite linkul</Button>
      </form>
      <Link to="/login" className="mt-6 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-onlight"><ArrowLeft className="h-4 w-4" aria-hidden />Înapoi la autentificare</Link>
    </AuthCard>
  )
}
