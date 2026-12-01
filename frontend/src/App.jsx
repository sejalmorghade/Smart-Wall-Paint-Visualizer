import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, PublicOnlyRoute } from './routes/ProtectedRoute';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { UserDashboard } from './pages/user/UserDashboard';
import { ImageUploadPage } from './pages/user/ImageUploadPage';
import { WallSelectionPage } from './pages/user/WallSelectionPage';
import { ColorDesignPreviewPage } from './pages/user/ColorDesignPreviewPage';
import { SavedDesignsPage } from './pages/user/SavedDesignsPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { ColorManagementPage } from './pages/admin/ColorManagementPage';
import { DesignManagementPage } from './pages/admin/DesignManagementPage';
import { UserActivityPage } from './pages/admin/UserActivityPage';
import { SavedDesignsOverviewPage } from './pages/admin/SavedDesignsOverviewPage';
import { SystemConfigurationsPage } from './pages/admin/SystemConfigurationsPage';
import { UserManagementPage } from './pages/admin/UserManagementPage';
import { FeedbackManagementPage } from './pages/admin/FeedbackManagementPage';
import { PublicLayout } from './layouts/PublicLayout';

function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="card auth-card" style={{ textAlign: 'center' }}>
        <h1 style={{ marginBottom: 8 }}>Page Not Found</h1>
        <p className="form-hint" style={{ marginBottom: 18 }}>
          The page you requested does not exist.
        </p>
        <Link to="/login" className="btn btn-primary">
          Return to WallPalette
        </Link>
      </div>
    </PublicLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Public Routes (2) */}
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnlyRoute>
                <RegisterPage />
              </PublicOnlyRoute>
            }
          />

          {/* User Routes (5) */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRole="user">
                <UserDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/upload"
            element={
              <ProtectedRoute allowedRole="user">
                <ImageUploadPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/wall-selection"
            element={
              <ProtectedRoute allowedRole="user">
                <WallSelectionPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/preview"
            element={
              <ProtectedRoute allowedRole="user">
                <ColorDesignPreviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/saved-designs"
            element={
              <ProtectedRoute allowedRole="user">
                <SavedDesignsPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes (6) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/colours"
            element={
              <ProtectedRoute allowedRole="admin">
                <ColorManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/designs"
            element={
              <ProtectedRoute allowedRole="admin">
                <DesignManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/activity"
            element={
              <ProtectedRoute allowedRole="admin">
                <UserActivityPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/saved-designs"
            element={
              <ProtectedRoute allowedRole="admin">
                <SavedDesignsOverviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/configurations"
            element={
              <ProtectedRoute allowedRole="admin">
                <SystemConfigurationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRole="admin">
                <UserManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/feedback"
            element={
              <ProtectedRoute allowedRole="admin">
                <FeedbackManagementPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
