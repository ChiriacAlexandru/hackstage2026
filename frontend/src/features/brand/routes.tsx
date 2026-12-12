import { RequireAuth } from '@/core/session';
import { BRAND_STUDIO_PATH } from '@/config/app';
import { Navigate, type RouteObject } from 'react-router-dom';
import { BrandStudioLayout } from './BrandStudioLayout';
import NotificationsPage from '@/shared/pages/NotificationsPage';
import Onboarding from './pages/Onboarding';
import LiveMarketplace from '@/features/public/pages/LiveMarketplace';
import Matching from './pages/Matching';
import Products from './pages/Products';
import Campaigns from './pages/Campaigns';
import CampaignNew from './pages/CampaignNew';
import CampaignDetail from './pages/CampaignDetail';
import AiStudio from './pages/AiStudio';
import Creatives from './pages/Creatives';
import Collaborations from './pages/Collaborations';
import Licenses from './pages/Licenses';
import Messages from './pages/Messages';
import Credits from './pages/Credits';
import Billing from './pages/Billing';
import Settings from './pages/Settings';

/** Rutele modulului Brand (Persoana 2). */
export const brandRoutes: RouteObject[] = [{ element: <RequireAuth role="brand" />, children: [
  { path: '/brand/onboarding', element: <Onboarding /> },
  {
    path: '/brand',
    element: <BrandStudioLayout />,
    children: [
      { index: true, element: <Navigate to={BRAND_STUDIO_PATH} replace /> },
      { path: 'dashboard', element: <Navigate to={BRAND_STUDIO_PATH} replace /> },
      { path: 'notifications', element: <NotificationsPage audience="brand" /> },
      { path: 'discover', element: <LiveMarketplace /> },
      { path: 'matching', element: <Matching /> },
      { path: 'favorites', element: <LiveMarketplace favoritesOnly /> },
      { path: 'products', element: <Products /> },
      { path: 'campaigns', element: <Campaigns /> },
      { path: 'campaigns/new', element: <CampaignNew /> },
      { path: 'campaigns/:id', element: <CampaignDetail /> },
      { path: 'ai-studio', element: <AiStudio /> },
      { path: 'creatives', element: <Creatives /> },
      { path: 'collaborations', element: <Collaborations /> },
      { path: 'licenses', element: <Licenses /> },
      { path: 'messages', element: <Messages /> },
      { path: 'credits', element: <Credits /> },
      { path: 'billing', element: <Billing /> },
      { path: 'settings', element: <Settings /> },
    ],
  },
]}];
