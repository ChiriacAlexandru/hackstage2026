import { RequireAuth } from '@/core/session';
import { Navigate, type RouteObject } from 'react-router-dom';
import { DashboardLayout } from '@/shared/layout/DashboardLayout';
import { creatorNav } from '@/shared/layout/nav';
import NotificationsPage from '@/shared/pages/NotificationsPage';
import Dashboard from './pages/Dashboard';
import ContentAnalysis from './pages/ContentAnalysis';
import Audience from './pages/Audience';
import DigitalTwin from './pages/DigitalTwin';
import Requests from './pages/Requests';
import Collaborations from './pages/Collaborations';
import Licenses from './pages/Licenses';
import Restrictions from './pages/Restrictions';
import Approvals from './pages/Approvals';
import Creatives from './pages/Creatives';
import Messages from './pages/Messages';
import Earnings from './pages/Earnings';

/** Rutele modulului Creator (Persoana 3). */
export const creatorRoutes: RouteObject[] = [{ element: <RequireAuth role="creator" />, children: [
  { path: '/creator/onboarding', element: <Navigate replace to="/creator/settings" /> },
  {
    path: '/creator',
    element: <DashboardLayout role="creator" nav={creatorNav} areaLabel="Navigare creator" />,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'notifications', element: <NotificationsPage audience="creator" /> },
      { path: 'profile', element: <Dashboard /> },
      { path: 'social-accounts', element: <Dashboard /> },
      { path: 'content-analysis', element: <ContentAnalysis /> },
      { path: 'audience', element: <Audience /> },
      { path: 'digital-twin', element: <DigitalTwin /> },
      { path: 'services', element: <Dashboard /> },
      { path: 'requests', element: <Requests /> },
      { path: 'collaborations', element: <Collaborations /> },
      { path: 'licenses', element: <Licenses /> },
      { path: 'restrictions', element: <Restrictions /> },
      { path: 'approvals', element: <Approvals /> },
      { path: 'creatives', element: <Creatives /> },
      { path: 'messages', element: <Messages /> },
      { path: 'earnings', element: <Earnings /> },
      { path: 'settings', element: <Dashboard /> },
    ],
  },
]}];
