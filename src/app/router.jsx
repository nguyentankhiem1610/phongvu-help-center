import { createBrowserRouter, Navigate } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout';
import HomePage from '../features/home/pages/HomePage';
import ServicesPage from '../features/services/pages/ServicesPage';
import BookingPage from '../features/booking/pages/BookingPage';
import TrackingPage from '../features/tracking/pages/TrackingPage';
import LoginPage from '../features/auth/pages/LoginPage';
import RegisterPage from '../features/auth/pages/RegisterPage';
import CustomerDashboard from '../features/customer/pages/CustomerDashboard';
import MyBookingsPage from '../features/customer/pages/MyBookingsPage';
import TechnicianDashboard from '../features/technician/pages/TechnicianDashboard';
import TechnicianJobsPage from '../features/technician/pages/TechnicianJobsPage';
import AdminDashboard from '../features/admin/pages/AdminDashboard';
import AdminBookingsPage from '../features/admin/pages/AdminBookingsPage';
import AdminPartsPage from '../features/admin/pages/AdminPartsPage';
import AdminReportsPage from '../features/admin/pages/AdminReportsPage';
import AdminTechniciansPage from '../features/admin/pages/AdminTechniciansPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'services', element: <ServicesPage /> },
      { path: 'booking', element: <BookingPage /> },
      { path: 'tracking', element: <TrackingPage /> },
      { path: 'track', element: <Navigate to="/tracking" replace /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'customer', element: <CustomerDashboard /> },
      { path: 'customer/bookings', element: <MyBookingsPage /> },
      { path: 'technician', element: <TechnicianDashboard /> },
      { path: 'technician/jobs', element: <TechnicianJobsPage /> },
      { path: 'admin', element: <AdminDashboard /> },
      { path: 'admin/bookings', element: <AdminBookingsPage /> },
      { path: 'admin/parts', element: <AdminPartsPage /> },
      { path: 'admin/reports', element: <AdminReportsPage /> },
      { path: 'admin/technicians', element: <AdminTechniciansPage /> },
    ],
  },
]);

