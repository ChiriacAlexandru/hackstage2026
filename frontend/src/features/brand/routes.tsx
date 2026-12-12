import { USE_MOCK } from '@/config/app';
import UnavailablePage from '@/shared/pages/UnavailablePage';
import { RequireAuth } from '@/core/session';
import { Navigate, type RouteObject } from 'react-router-dom';
import { DashboardLayout } from '@/shared/layout/DashboardLayout';
import { brandNav } from '@/shared/layout/nav';
import NotificationsPage from '@/shared/pages/NotificationsPage';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Discover from './pages/Discover';
import Matching from './pages/Matching';
import Favorites from './pages/Favorites';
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
  { path: '/brand/onboarding', element: USE_MOCK ? <Onboarding /> : <Navigate to="/brand/campaigns" replace /> },
  {
    path: '/brand',
    element: <DashboardLayout role="brand" nav={brandNav} areaLabel="Navigare brand" />,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: USE_MOCK ? <Dashboard /> : <Navigate to="/brand/campaigns" replace /> },
      { path: 'notifications', element: USE_MOCK ? <NotificationsPage audience="brand" /> : <UnavailablePage /> },
      { path: 'discover', element: USE_MOCK ? <Discover /> : <UnavailablePage /> },
      { path: 'matching', element: USE_MOCK ? <Matching /> : <UnavailablePage /> },
      { path: 'favorites', element: USE_MOCK ? <Favorites /> : <UnavailablePage /> },
      { path: 'products', element: USE_MOCK ? <Products /> : <UnavailablePage /> },
      { path: 'campaigns', element: <Campaigns /> },
      { path: 'campaigns/new', element: <CampaignNew /> },
      { path: 'campaigns/:id', element: <CampaignDetail /> },
      { path: 'ai-studio', element: USE_MOCK ? <AiStudio /> : <UnavailablePage /> },
      { path: 'creatives', element: USE_MOCK ? <Creatives /> : <UnavailablePage /> },
      { path: 'collaborations', element: USE_MOCK ? <Collaborations /> : <UnavailablePage /> },
      { path: 'licenses', element: USE_MOCK ? <Licenses /> : <UnavailablePage /> },
      { path: 'messages', element: USE_MOCK ? <Messages /> : <UnavailablePage /> },
      { path: 'credits', element: USE_MOCK ? <Credits /> : <UnavailablePage /> },
      { path: 'billing', element: USE_MOCK ? <Billing /> : <UnavailablePage /> },
      { path: 'settings', element: USE_MOCK ? <Settings /> : <UnavailablePage /> },
    ],
  },
]}];
