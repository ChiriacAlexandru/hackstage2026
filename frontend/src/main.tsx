import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Outlet, RouterProvider, createBrowserRouter, createHashRouter, type RouteObject } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ROUTER_MODE } from '@/config/app';
import { DemoStateProvider } from '@/shared/hooks/useResource';
import { SessionProvider } from '@/core/session';
import { creatorRoutes } from '@/features/creator/routes';
import { brandRoutes } from '@/features/brand/routes';
import { publicRoutes } from '@/features/public/routes';
import { ScrollToTop } from '@/shared/layout/ScrollToTop';
import './styles/index.css';

function RootLayout() {
  return (
    <>
      <ScrollToTop />
      <Outlet />
      <Toaster
        position="bottom-right"
        richColors
        closeButton
        toastOptions={{
          style: {
            fontFamily: 'var(--font-family)',
            borderRadius: '12px',
          },
        }}
      />
    </>
  );
}

const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [...brandRoutes, ...creatorRoutes, ...publicRoutes],
  },
];

// Hash router doar pentru previzualizarea publicată ca fișier unic; în aplicație: browser router.
const router = ROUTER_MODE === 'hash' ? createHashRouter(routes) : createBrowserRouter(routes);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DemoStateProvider>
      <SessionProvider>
        <RouterProvider router={router} />
      </SessionProvider>
    </DemoStateProvider>
  </StrictMode>,
);

try { localStorage.removeItem('marketplace_demo_store_v1'); } catch { /* Storage disabled */ }
