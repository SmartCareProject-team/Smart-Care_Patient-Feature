import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './auth/ProtectedRoute';
import Layout from './components/layout/Layout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import ProfilePage from './pages/profile/ProfilePage';
import AppointmentsPage from './pages/appointments/AppointmentsPage';
import BookAppointmentPage from './pages/appointments/BookAppointmentPage';
import EditAppointmentPage from './pages/appointments/EditAppointmentPage';
import MedicalRecordPage from './pages/medical-record/MedicalRecordPage';
import PrescriptionsPage from './pages/prescriptions/PrescriptionsPage';
import ConsultationListPage from './pages/consultation/ConsultationListPage';
import ConsultationPage from './pages/consultation/ConsultationPage';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Logged-in pages: protected + app layout */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/appointments" element={<AppointmentsPage />} />
          <Route path="/appointments/new" element={<BookAppointmentPage />} />
          <Route path="/appointments/:id/edit" element={<EditAppointmentPage />} />
          <Route path="/medical-record" element={<MedicalRecordPage />} />
          <Route path="/prescriptions" element={<PrescriptionsPage />} />
          <Route path="/consultation" element={<ConsultationListPage />} />
          <Route path="/consultation/:appointmentId" element={<ConsultationPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
