import type { ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import { AppLayout } from './components/AppLayout';
import { useAuth } from './lib/auth';
import Appointments from './pages/Appointments';
import Encounters from './pages/Encounters';
import Home from './pages/Home';
import Inbox from './pages/Inbox';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import PatientChart from './pages/PatientChart';
import Patients from './pages/Patients';
import Providers from './pages/Providers';
import Reports from './pages/Reports';
import Results from './pages/Results';
import Settings from './pages/Settings';

function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Home />} />
        <Route path="patients" element={<Patients />} />
        <Route path="patients/:id" element={<PatientChart />} />
        <Route path="appointments" element={<Appointments />} />
        <Route path="encounters" element={<Encounters />} />
        <Route path="results" element={<Results />} />
        <Route path="inbox" element={<Inbox />} />
        <Route path="providers" element={<Providers />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
