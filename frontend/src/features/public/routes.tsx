import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, useParams, type RouteObject } from 'react-router-dom';
import { BRAND_STUDIO_PATH } from '@/config/app';
import { useSession } from '@/core/session';
import { AuthLayout, PublicLayout } from './shared/components/layout';
const LandingPage = lazy(() => import('../landing/LandingPage'));

import LiveMarketplace from './pages/LiveMarketplace';

const PublishedProfile = lazy(() => import('./pages/PublishedProfile'));
const PricingPage = lazy(() => import('./pages/PricingPage'));
const HowItWorksPage = lazy(() => import('./pages/HowItWorksPage'));
const FaqPage = lazy(() => import('./pages/FaqPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterChoicePage = lazy(() => import('./pages/auth/RegisterChoicePage'));
const RegisterBrandPage = lazy(() => import('./pages/auth/RegisterBrandPage'));
const RegisterCreatorPage = lazy(() => import('./pages/auth/RegisterCreatorPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'));

function CreatorAlias({legacy = false}: {legacy?: boolean}) {
  const {handle, slug} = useParams();
  const username = legacy ? slug : handle?.match(/^@(.+)$/)?.[1];
  if (!username || !/^[a-z0-9._]{3,24}$/.test(username)) return withSuspense(<NotFoundPage />);
  return <Navigate to={'/creators/'+encodeURIComponent(username)} replace />;
}

function PageFallback() {
  return (
    <div className="container-page py-20" role="status" aria-live="polite">
      <div className="skeleton-dark h-10 w-1/2" />
      <span className="sr-only">Se încarcă pagina…</span>
    </div>
  );
}

const withSuspense = (el: ReactNode) => <Suspense fallback={<PageFallback />}>{el}</Suspense>;

function Home() {
  const { session, loading } = useSession();
  if (loading) return <PageFallback />;
  if (session.role === 'brand') return <Navigate to={BRAND_STUDIO_PATH} replace />;
  return withSuspense(<LandingPage />);
}

/** Rutele modulului Public & Auth (Marketplace). */
export const publicRoutes: RouteObject[] = [
  // Cinematic landing ("The Creator Universe") has its own navigation + footer, so it sits outside PublicLayout.
  { path: '/', element: <Home /> },
  {
    element: <PublicLayout />,
    children: [
      { path: '/explore', element: withSuspense(<LiveMarketplace />) },
      { path: '/explore/search', element: withSuspense(<LiveMarketplace />) },
      { path: '/pricing', element: withSuspense(<PricingPage />) },
      { path: '/how-it-works', element: withSuspense(<HowItWorksPage />) },
      { path: '/faq', element: withSuspense(<FaqPage />) },
      { path: '/contact', element: withSuspense(<ContactPage />) },
      { path: '/legal', element: withSuspense(<LegalPage />) },
      { path: '/c/:slug', element: <CreatorAlias legacy /> },
      { path: '/creators/:username', element: withSuspense(<PublishedProfile />) },
      { path: '/:handle', element: <CreatorAlias /> },
      { path: '*', element: withSuspense(<NotFoundPage />) },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: '/verify-email', element: <VerifyEmailPage /> },
      { path: '/login', element: withSuspense(<LoginPage />) },
      { path: '/register', element: withSuspense(<RegisterChoicePage />) },
      { path: '/register/brand', element: withSuspense(<RegisterBrandPage />) },
      { path: '/register/creator', element: withSuspense(<RegisterCreatorPage />) },
      { path: '/forgot-password', element: withSuspense(<ForgotPasswordPage />) },
      { path: '/reset-password', element: withSuspense(<ResetPasswordPage />) },
    ],
  },
];
