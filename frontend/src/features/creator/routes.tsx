import { USE_MOCK } from '@/config/app';
import UnavailablePage from '@/shared/pages/UnavailablePage';
import { RequireAuth } from '@/core/session';
import { Navigate, type RouteObject } from 'react-router-dom';
import { DashboardLayout } from '@/shared/layout/DashboardLayout';
import { creatorNav } from '@/shared/layout/nav';
import NotificationsPage from '@/shared/pages/NotificationsPage';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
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
  { path: '/creator/onboarding', element: USE_MOCK ? <Onboarding /> : <UnavailablePage /> },
  {
    path: '/creator',
    element: <DashboardLayout role="creator" nav={creatorNav} areaLabel="Navigare creator" />,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: USE_MOCK ? <Dashboard /> : <UnavailablePage /> },
      { path: 'notifications', element: USE_MOCK ? <NotificationsPage audience="creator" /> : <UnavailablePage /> },
      { path: 'profile', element: USE_MOCK ? <Profile /> : <UnavailablePage /> },
      { path: 'social-accounts', element: USE_MOCK ? <SocialAccounts /> : <UnavailablePage /> },
      { path: 'content-analysis', element: USE_MOCK ? <ContentAnalysis /> : <UnavailablePage /> },
      { path: 'audience', element: USE_MOCK ? <Audience /> : <UnavailablePage /> },
      { path: 'digital-twin', element: USE_MOCK ? <DigitalTwin /> : <UnavailablePage /> },
      { path: 'services', element: USE_MOCK ? <Services /> : <UnavailablePage /> },
      { path: 'requests', element: USE_MOCK ? <Requests /> : <UnavailablePage /> },
      { path: 'collaborations', element: USE_MOCK ? <Collaborations /> : <UnavailablePage /> },
      { path: 'licenses', element: USE_MOCK ? <Licenses /> : <UnavailablePage /> },
      { path: 'restrictions', element: USE_MOCK ? <Restrictions /> : <UnavailablePage /> },
      { path: 'approvals', element: USE_MOCK ? <Approvals /> : <UnavailablePage /> },
      { path: 'creatives', element: USE_MOCK ? <Creatives /> : <UnavailablePage /> },
      { path: 'messages', element: USE_MOCK ? <Messages /> : <UnavailablePage /> },
      { path: 'earnings', element: USE_MOCK ? <Earnings /> : <UnavailablePage /> },
      { path: 'settings', element: USE_MOCK ? <Settings /> : <UnavailablePage /> },
    ],
  },
]}];
