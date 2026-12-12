import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, type RouteObject } from 'react-router-dom';
import { AuthLayout, PublicLayout } from './shared/components/layout';
const LandingPage = lazy(() => import('../landing/LandingPage'));

const ExplorePage = lazy(() => import('./pages/ExplorePage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const CreatorProfilePage = lazy(() => import('./pages/CreatorProfilePage'));
const PricingPage = lazy(() => import('./pages/PricingPage'));
const HowItWorksPage = lazy(() => import('./pages/HowItWorksPage'));
const FaqPage = lazy(() => import('./pages/FaqPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const DemoHubPage = lazy(() => import('./pages/DemoHubPage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterChoicePage = lazy(() => import('./pages/auth/RegisterChoicePage'));
const RegisterBrandPage = lazy(() => import('./pages/auth/RegisterBrandPage'));
const RegisterCreatorPage = lazy(() => import('./pages/auth/RegisterCreatorPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'));

function PageFallback() {
  return (
    <div className="container-page py-20" role="status" aria-live="polite">
      <div className="skeleton-dark h-10 w-1/2" />
      <span className="sr-only">Se încarcă pagina…</span>
    </div>
  );
}

const withSuspense = (el: ReactNode) => <Suspense fallback={<PageFallback />}>{el}</Suspense>;

/** Rutele modulului Public & Auth (Marketplace). */
export const publicRoutes: RouteObject[] = [
  // Cinematic landing ("The Creator Universe") has its own navigation + footer, so it sits outside PublicLayout.
  { path: '/', element: withSuspense(<LandingPage />) },
  {
    element: <PublicLayout />,
    children: [
      { path: '/explore', element: withSuspense(<ExplorePage />) },
      { path: '/explore/search', element: withSuspense(<SearchPage />) },
      { path: '/pricing', element: withSuspense(<PricingPage />) },
      { path: '/how-it-works', element: withSuspense(<HowItWorksPage />) },
      { path: '/faq', element: withSuspense(<FaqPage />) },
      { path: '/contact', element: withSuspense(<ContactPage />) },
      { path: '/demo', element: withSuspense(<DemoHubPage />) },
      { path: '/legal', element: withSuspense(<LegalPage />) },
      { path: '/c/:slug', element: <Navigate to="/@ana.demo" replace /> },
      // /@username — validarea prefixului „@” se face în CreatorProfilePage
      { path: '/:handle', element: withSuspense(<CreatorProfilePage />) },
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
