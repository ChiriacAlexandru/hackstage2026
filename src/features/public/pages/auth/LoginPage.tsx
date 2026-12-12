import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/core/session';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { AuthCard } from '../../shared/components/layout';
import { Button, ButtonLink, Checkbox, DemoNotice, Input, SuccessState } from '../../shared/components/ui';
import { FormError, PasswordInput, isEmail } from '../../features/auth';
import { ApiError, login, type AuthResult } from '../../api';

export default function LoginPage() {
  useDocumentTitle('Autentificare');
  const navigate = useNavigate();
  const { loginAsBrand, loginAsCreator } = useSession();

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
      if (res.accountType === 'brand') loginAsBrand(email);
      else loginAsCreator(email);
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

  function quickEnter(role: 'brand' | 'creator') {
    if (role === 'brand') {
      loginAsBrand();
      toast.success('Autentificat ca Brand demo (Lumina Skincare SRL).');
      navigate('/brand/dashboard');
    } else {
      loginAsCreator();
      toast.success('Autentificat ca Creator demo (Ana Demo).');
      navigate('/creator/dashboard');
    }
  }

  if (done) {
    return (
      <SuccessState
        className="w-full max-w-md"
        title="Te-ai autentificat"
        description={
          done.accountType === 'brand'
            ? 'Cont de brand (demo). Poți accesa direct panoul companiei tale.'
            : 'Cont de creator (demo). Poți accesa direct panoul tău de creator.'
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
      <div className="mb-6 rounded-control border border-line-light bg-surface-soft p-4">
        <p className="text-caption font-semibold text-onlight">Acces rapid demo (un click)</p>
        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
          <Button variant="outlineLight" onClick={() => quickEnter('brand')} leftIcon={<Building2 className="h-4 w-4" aria-hidden />}>
            Intră ca Brand
          </Button>
          <Button variant="outlineLight" onClick={() => quickEnter('creator')} leftIcon={<Sparkles className="h-4 w-4" aria-hidden />}>
            Intră ca Creator
          </Button>
        </div>
      </div>

      <FormError message={formError} />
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
        <DemoNotice>Mod demo: un email care conține „brand” intră ca Brand, altfel ca Creator. Parola „gresit” arată eroarea.</DemoNotice>
      </form>
    </AuthCard>
  );
}
