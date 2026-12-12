import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useSession } from '@/core/session';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { AuthCard } from '../../shared/components/layout';
import { Button, ButtonLink, Checkbox, Input, SuccessState } from '../../shared/components/ui';
import { FormError, PasswordInput, isEmail } from '../../features/auth';
import { ApiError, login, type AuthResult, resendVerification } from '../../api';

export default function LoginPage() {
  useDocumentTitle('Autentificare');
  const { refresh } = useSession();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<AuthResult>();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!isEmail(email)) next.email = 'Introdu o adresă de email validă.';
    if (!password) next.password = 'Introdu parola.';
    setErrors(next);
    setFormError(undefined);
    if (Object.keys(next).length) return;
    setLoading(true);
    try {
      const res = await login({ email, password, remember });
      await refresh();
      setDone(res);
      toast.success('Te-ai autentificat cu succes!');
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Nu ne-am putut conecta. Încearcă din nou.';
      setFormError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <SuccessState
        className="w-full max-w-md"
        title="Te-ai autentificat"
        description={
          done.accountType === 'brand'
            ? 'Cont de brand. Poți accesa direct panoul companiei tale.'
            : 'Cont de creator. Poți accesa direct panoul tău de creator.'
        }
        action={
          <ButtonLink to={done.accountType === 'brand' ? '/brand/dashboard' : '/creator/dashboard'}>
            {done.accountType === 'brand' ? 'Deschide panoul brand' : 'Deschide panoul creator'}
          </ButtonLink>
        }
      />
    );
  }

  return (
    <AuthCard
      title="Bine ai revenit"
      subtitle={
        <>
          Nu ai cont?{' '}
          <Link to="/register" className="font-semibold text-onlight underline underline-offset-4">
            Creează unul gratuit
          </Link>
        </>
      }
    >
      <FormError message={formError} />
      <Button variant="ghostLight" onClick={async () => { if (!isEmail(email)) { setFormError('Introdu emailul pentru retrimitere.'); return; } try { await resendVerification(email); toast.success('Dac? adresa este eligibil?, vei primi un email.'); } catch { setFormError('Emailul nu a putut fi trimis. ?ncearc? din nou.'); } }}>Retrimite emailul de confirmare</Button>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <Input label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} required />
        <PasswordInput label="Parolă" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} required />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Checkbox label="Ține-mă minte" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          <Link to="/forgot-password" className="inline-flex min-h-11 items-center text-[15px] font-semibold text-onlight underline underline-offset-4">
            Ai uitat parola?
          </Link>
        </div>
        <Button type="submit" fullWidth size="lg" loading={loading}>
          Autentifică-te
        </Button>
      </form>
    </AuthCard>
  );
}
