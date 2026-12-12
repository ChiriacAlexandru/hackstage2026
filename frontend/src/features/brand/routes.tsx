import { RequireAuth } from '@/core/session';
import { Navigate, type RouteObject } from 'react-router-dom';
import { DashboardLayout } from '@/shared/layout/DashboardLayout';
import { brandNav } from '@/shared/layout/nav';
import NotificationsPage from '@/shared/pages/NotificationsPage';
import Dashboard from './pages/Dashboard';
import Matching from './pages/Matching';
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

/** Rutele modulului Brand (Persoana 2). */
export const brandRoutes: RouteObject[] = [{ element: <RequireAuth role="brand" />, children: [
  { path: '/brand/onboarding', element: <Navigate replace to="/brand/settings" /> },
  {
    path: '/brand',
    element: <DashboardLayout role="brand" nav={brandNav} areaLabel="Navigare brand" />,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'notifications', element: <NotificationsPage audience="brand" /> },
      { path: 'discover', element: <Dashboard /> },
      { path: 'matching', element: <Matching /> },
      { path: 'favorites', element: <Dashboard /> },
      { path: 'products', element: <Dashboard /> },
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
      { path: 'settings', element: <Dashboard /> },
    ],
  },
]}];
