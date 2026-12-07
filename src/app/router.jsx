import { createBrowserRouter, Navigate } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout';
import DashboardLayout from '../components/layout/DashboardLayout';
import RequireRole from '../components/layout/RequireRole';
import { ROLES } from '../constants/roles';
import HomePage from '../features/home/pages/HomePage';
import ServicesPage from '../features/services/pages/ServicesPage';
import BookingPage from '../features/booking/pages/BookingPage';
import TrackingPage from '../features/tracking/pages/TrackingPage';
import LoginPage from '../features/auth/pages/LoginPage';
import RegisterPage from '../features/auth/pages/RegisterPage';
import ResetPasswordPage from '../features/auth/pages/ResetPasswordPage';
import CustomerDashboard from '../features/customer/pages/CustomerDashboard';
import MyBookingsPage from '../features/customer/pages/MyBookingsPage';
import TechnicianDashboard from '../features/technician/pages/TechnicianDashboard';
import TechnicianJobsPage from '../features/technician/pages/TechnicianJobsPage';
import AdminDashboard from '../features/admin/pages/AdminDashboard';
import AdminBookingsPage from '../features/admin/pages/AdminBookingsPage';
import AdminPartsPage from '../features/admin/pages/AdminPartsPage';
import AdminLaptopsPage from '../features/admin/pages/AdminLaptopsPage';
import AdminReportsPage from '../features/admin/pages/AdminReportsPage';
import AdminTechniciansPage from '../features/admin/pages/AdminTechniciansPage';
import NotFoundPage from '../features/home/pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'services', element: <ServicesPage /> },
      { path: 'booking', element: <RequireRole roles={[ROLES.CUSTOMER]}><BookingPage /></RequireRole> },
      { path: 'tracking', element: <TrackingPage /> },
      { path: 'track', element: <Navigate to="/tracking" replace /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'reset-password', element: <ResetPasswordPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  { path: '/customer', element: <RequireRole roles={[ROLES.CUSTOMER]}><DashboardLayout /></RequireRole>, children: [
    { index: true, element: <CustomerDashboard /> },
    { path: 'bookings', element: <MyBookingsPage /> },
  ] },
  { path: '/technician', element: <RequireRole roles={[ROLES.TECHNICIAN]}><DashboardLayout /></RequireRole>, children: [
    { index: true, element: <TechnicianDashboard /> },
    { path: 'jobs', element: <TechnicianJobsPage /> },
  ] },
  { path: '/admin', element: <RequireRole roles={[ROLES.ADMIN]}><DashboardLayout /></RequireRole>, children: [
    { index: true, element: <AdminDashboard /> },
    { path: 'bookings', element: <AdminBookingsPage /> },
    { path: 'parts', element: <AdminPartsPage /> },
    { path: 'laptops', element: <AdminLaptopsPage /> },
    { path: 'reports', element: <AdminReportsPage /> },
    { path: 'technicians', element: <AdminTechniciansPage /> },
  ] },
]);

