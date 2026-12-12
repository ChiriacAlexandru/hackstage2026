import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { BRAND_STUDIO_PATH } from '@/config/app';
import { useSession } from '@/core/session';
import { Button, LinkButton, Logo } from '@/shared/components';
import '@/shared/layout/dashboard-theme.css';

export function BrandStudioLayout() {
  const { pathname } = useLocation();
  const { logout } = useSession();
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);

  async function signOut() {
    setLeaving(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch {
      toast.error('Deconectarea a eșuat. Încearcă din nou.');
      setLeaving(false);
    }
  }

  return (
    <div className="dash min-h-dvh">
      <a
        href="#main"
        className="sr-only z-50 focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-control focus:bg-surface focus:p-3 focus:text-on-light"
      >
        Sari la conținut
      </a>
      <header className="mx-auto flex min-h-16 w-full max-w-[86rem] flex-wrap items-center justify-between gap-x-4 px-4 sm:px-8 lg:px-12">
        <Logo to={BRAND_STUDIO_PATH} compact />
        <div className="flex flex-wrap items-center gap-1">
          {pathname !== BRAND_STUDIO_PATH && (
            <LinkButton
              to={BRAND_STUDIO_PATH}
              tone="dark"
              variant="ghost"
              size="sm"
              icon={<ArrowLeft size={16} aria-hidden />}
            >
              Înapoi la creare
            </LinkButton>
          )}
          <Button
            tone="dark"
            variant="ghost"
            size="sm"
            loading={leaving}
            icon={<LogOut size={16} aria-hidden />}
            onClick={() => void signOut()}
          >
            Deconectare
          </Button>
        </div>
      </header>
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-[86rem] px-4 pb-8 pt-3 outline-none sm:px-8 lg:px-12 lg:pt-5"
      >
        <Outlet />
      </main>
    </div>
  );
}
