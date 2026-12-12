import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { AuthCard } from '../../shared/components/layout';
import { Button, ButtonLink, DemoNotice, SuccessState } from '../../shared/components/ui';
import { FormError, PasswordInput, passwordIssues } from '../../features/auth';
import { resetPassword } from '../../api';

export default function ResetPasswordPage() {
  useDocumentTitle('Setare parolă nouă');
  const [params] = useSearchParams();
  const token = params.get('token') ?? 'demo-token';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [formError, setFormError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    const issue = passwordIssues(password);
    if (issue) next.password = issue;
    if (confirm !== password) next.confirm = 'Parolele nu coincid.';
    setErrors(next);
    setFormError(undefined);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await resetPassword(token, password);
      setDone(true);
      toast.success('Parola a fost actualizată!');
    } catch {
      setFormError('Nu am putut actualiza parola. Încearcă din nou.');
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <SuccessState
        className="w-full max-w-md"
        title="Parolă actualizată"
        description="Te poți autentifica acum cu noua parolă."
        action={<ButtonLink to="/login" variant="dark">Mergi la autentificare</ButtonLink>}
      />
    );
  }

  return (
    <AuthCard title="Alege o parolă nouă" subtitle="Introdu noua parolă pentru contul tău.">
      <FormError message={formError} />
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <PasswordInput
          label="Parolă nouă"
          autoComplete="new-password"
          showStrength
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          hint="Minimum 8 caractere, cu litere și cifre."
          required
        />
        <PasswordInput
          label="Confirmă parola"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={errors.confirm}
          required
        />
        <Button type="submit" fullWidth size="lg" loading={loading}>
          Salvează parola nouă
        </Button>
        <DemoNotice>Mod demo (token: {token}): schimbarea parolei este simulată.</DemoNotice>
      </form>
      <Link to="/login" className="mt-6 inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-onlight">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Înapoi la autentificare
      </Link>
    </AuthCard>
  );
}
