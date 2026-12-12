import { RequireAuth } from '@/core/session';
import { Navigate, type RouteObject } from 'react-router-dom';
import { DashboardLayout } from '@/shared/layout/DashboardLayout';
import { creatorNav } from '@/shared/layout/nav';
import NotificationsPage from '@/shared/pages/NotificationsPage';
import Onboarding from './pages/Onboarding';
import DemoDashboard from './pages/Dashboard';
import Dashboard from '@/shared/layout/AccountDashboard';
import { USE_MOCK } from '@/config/app';
import Profile from './pages/Profile';
import SocialAccounts from './pages/SocialAccounts';
import ContentAnalysis from './pages/ContentAnalysis';
import Audience from './pages/Audience';
import DigitalTwin from './pages/DigitalTwin';
import Services from './pages/Services';
import Requests from './pages/Requests';
import Collaborations from './pages/Collaborations';
import Licenses from './pages/Licenses';
import Restrictions from './pages/Restrictions';
import Approvals from './pages/Approvals';
import Creatives from './pages/Creatives';
import Messages from './pages/Messages';
import Earnings from './pages/Earnings';
import Settings from './pages/Settings';

/** Rutele modulului Creator (Persoana 3). */
export const creatorRoutes: RouteObject[] = [{ element: <RequireAuth role="creator" />, children: [
  { path: '/creator/onboarding', element: <Onboarding /> },
  {
    path: '/creator',
    element: <DashboardLayout role="creator" nav={creatorNav} areaLabel="Navigare creator" />,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <Dashboard /> },
      ...(USE_MOCK ? [{ path: 'dashboard/demo', element: <DemoDashboard /> }] : []),
      { path: 'notifications', element: <NotificationsPage audience="creator" /> },
      { path: 'profile', element: <Profile /> },
      { path: 'social-accounts', element: <SocialAccounts /> },
      { path: 'content-analysis', element: <ContentAnalysis /> },
      { path: 'audience', element: <Audience /> },
      { path: 'digital-twin', element: <DigitalTwin /> },
      { path: 'services', element: <Services /> },
      { path: 'requests', element: <Requests /> },
      { path: 'collaborations', element: <Collaborations /> },
      { path: 'licenses', element: <Licenses /> },
      { path: 'restrictions', element: <Restrictions /> },
      { path: 'approvals', element: <Approvals /> },
      { path: 'creatives', element: <Creatives /> },
      { path: 'messages', element: <Messages /> },
      { path: 'earnings', element: <Earnings /> },
      { path: 'settings', element: <Settings /> },
    ],
  },
]}];
