import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminProvider, useAdmin } from './hooks/useAdmin';
import { ToastProvider } from './context/ToastContext';
import ToastContainer from './components/ToastContainer';
import AdminLayout from './components/AdminLayout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import EnquiriesPage from './pages/EnquiriesPage';
import EnquiryDetailPage from './pages/EnquiryDetailPage';
import ProfilePage from './pages/ProfilePage';
import ActivityPage from './pages/ActivityPage';
import SocialMediaPage from './pages/SocialMediaPage';
import PromotionPage from './pages/PromotionPage';
import ClientsPage from './pages/ClientsPage';

function AdminLoadingScreen() {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px',
        background: '#F0F4F9',
        color: '#14264F',
        fontFamily: "'Plus Jakarta Sans', Arial, sans-serif",
      }}
    >
      <div style={{ fontSize: '18px', fontWeight: 700 }}>TriCube Admin</div>
      <div style={{ fontSize: '14px', color: '#64748B' }}>Checking session…</div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { admin, loading } = useAdmin();
  if (loading) return <AdminLoadingScreen />;
  if (!admin) return <Navigate to="/admin" replace />;
  return <AdminLayout>{children}</AdminLayout>;
}

function AdminRoutes() {
  const { admin, loading } = useAdmin();

  return (
    <Routes>
      <Route
        path="/admin"
        element={
          loading ? <AdminLoadingScreen /> :
          admin ? <Navigate to="/admin/dashboard" replace /> : <LoginPage />
        }
      />
      <Route path="/admin/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/admin/enquiries" element={<ProtectedRoute><EnquiriesPage /></ProtectedRoute>} />
      <Route path="/admin/enquiries/:id" element={<ProtectedRoute><EnquiryDetailPage /></ProtectedRoute>} />
      <Route path="/admin/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route path="/admin/activity" element={<ProtectedRoute><ActivityPage /></ProtectedRoute>} />
      <Route path="/admin/social-media" element={<ProtectedRoute><SocialMediaPage /></ProtectedRoute>} />
      <Route path="/admin/promotion" element={<ProtectedRoute><PromotionPage /></ProtectedRoute>} />
      <Route path="/admin/clients" element={<ProtectedRoute><ClientsPage /></ProtectedRoute>} />
      <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}

export default function AdminApp() {
  return (
    <ToastProvider>
      <AdminProvider>
        <AdminRoutes />
        <ToastContainer />
      </AdminProvider>
    </ToastProvider>
  );
}
