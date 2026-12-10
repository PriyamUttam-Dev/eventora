import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { GuestOnly, RequireAuth } from './components/layout/RequireAuth';
import { PageLoader } from './components/ui';

// Route-level code splitting: visitors opening an event page never download the dashboard code.
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const EventsList = lazy(() => import('./pages/EventsList'));
const CreateEvent = lazy(() => import('./pages/CreateEvent'));
const Profile = lazy(() => import('./pages/Profile'));
const PublicEvent = lazy(() => import('./pages/PublicEvent'));
const TicketPage = lazy(() => import('./pages/TicketPage'));
const NotFound = lazy(() => import('./pages/NotFound'));
const EventWorkspace = lazy(() => import('./pages/event/EventWorkspace'));
const EventOverview = lazy(() => import('./pages/event/EventOverview'));
const EventDetails = lazy(() => import('./pages/event/EventDetails'));
const LandingBuilder = lazy(() => import('./pages/event/LandingBuilder'));
const FormBuilder = lazy(() => import('./pages/event/FormBuilder'));
const TicketsEditor = lazy(() => import('./pages/event/TicketsEditor'));
const Participants = lazy(() => import('./pages/event/Participants'));
const EventSettings = lazy(() => import('./pages/event/EventSettings'));
const EventPreview = lazy(() => import('./pages/event/EventPreview'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
        <Route path="/signup" element={<GuestOnly><Signup /></GuestOnly>} />
        <Route path="/verify-email" element={<GuestOnly><VerifyEmail /></GuestOnly>} />
        <Route path="/forgot-password" element={<GuestOnly><ForgotPassword /></GuestOnly>} />

        {/* Public, no login */}
        <Route path="/event/:slug" element={<PublicEvent />} />
        <Route path="/r/:registrationId" element={<TicketPage />} />

        {/* Organizer area */}
        <Route path="/dashboard/events/:id/preview" element={<RequireAuth><EventPreview /></RequireAuth>} />
        <Route path="/dashboard" element={<RequireAuth><AppShell /></RequireAuth>}>
          <Route index element={<Dashboard />} />
          <Route path="events" element={<EventsList />} />
          <Route path="events/new" element={<CreateEvent />} />
          <Route path="profile" element={<Profile />} />
          <Route path="events/:id" element={<EventWorkspace />}>
            <Route index element={<EventOverview />} />
            <Route path="details" element={<EventDetails />} />
            <Route path="landing" element={<LandingBuilder />} />
            <Route path="form" element={<FormBuilder />} />
            <Route path="tickets" element={<TicketsEditor />} />
            <Route path="participants" element={<Participants />} />
            <Route path="settings" element={<EventSettings />} />
          </Route>
        </Route>

        {/* Platform admin */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminDashboard />} />

        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </Suspense>
  );
}
