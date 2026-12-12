import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/shared/components/Logo';
import { SkipLink } from './PublicLayout';

/** Login/register: formular alb pe fundal Dark Plum (DESIGN.md §6). */
export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <SkipLink />
      <header className="container-page flex h-16 items-center justify-between gap-4 lg:h-[72px]">
        <Logo />
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-1.5 text-caption font-semibold text-ondark-muted transition-colors hover:text-ondark"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Înapoi la marketplace
        </Link>
      </header>
      <main id="main" tabIndex={-1} className="flex flex-1 items-start justify-center px-4 pb-16 pt-4 focus:outline-none sm:pt-10">
        <Outlet />
      </main>
    </div>
  );
}

export function AuthCard({ title, subtitle, children, wide }: { title: string; subtitle?: React.ReactNode; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={`surface-light w-full ${wide ? 'max-w-2xl' : 'max-w-md'} rounded-card bg-surface p-6 text-onlight sm:p-8`}>
      <h1 className="text-h1">{title}</h1>
      {subtitle && <p className="mt-2 text-[15px] text-onlight-muted">{subtitle}</p>}
      <div className="mt-6">{children}</div>
    </div>
  );
}
