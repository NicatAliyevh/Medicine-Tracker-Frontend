import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { GuestRoute, ProtectedRoute } from './components/auth/RouteGuards'
import AppLayout from './components/layout/AppLayout'

// Auth pages
import {
  LoginPage,
  RegisterPage,
  VerifyPage,
  ForgotPasswordPage,
  ResetPasswordPage,
} from './components/auth/AuthPages'

// App pages
import Dashboard from './components/dashboard/Dashboard'
import IntakesPage from './components/dashboard/IntakesPage'
import MedicinesPage from './components/medicines/MedicinesPage'
import SchedulePage from './components/schedule/SchedulePage'
import NotificationsPage from './components/notifications/NotificationsPage'
import ProfilePage from './components/user/ProfilePage'
import CaregiverPatientsPage from './components/caregiver/CaregiverPatientsPage'
import {
  AdminTasksPage,
  AdminUsersPage,
  AdminMedicinesPage,
} from './components/admin/AdminPages'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* ── Public / Guest ── */}
        <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
        <Route path="/verify" element={<GuestRoute><VerifyPage /></GuestRoute>} />
        <Route path="/forgot-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />
        <Route path="/reset-password" element={<GuestRoute><ResetPasswordPage /></GuestRoute>} />

        {/* ── Authenticated shell ── */}
        <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>

          {/* Shared */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/medicines" element={<MedicinesPage />} />

          {/* Patient-only */}
          <Route
            path="/schedule"
            element={<ProtectedRoute roles={['PATIENT']}><SchedulePage /></ProtectedRoute>}
          />
          <Route
            path="/intakes"
            element={<ProtectedRoute roles={['PATIENT']}><IntakesPage /></ProtectedRoute>}
          />

          {/* Caregiver-only */}
          <Route
            path="/patients"
            element={<ProtectedRoute roles={['CAREGIVER']}><CaregiverPatientsPage /></ProtectedRoute>}
          />

          {/* Admin-only */}
          <Route
            path="/admin/tasks"
            element={<ProtectedRoute roles={['ADMIN']}><AdminTasksPage /></ProtectedRoute>}
          />
          <Route
            path="/admin/users"
            element={<ProtectedRoute roles={['ADMIN']}><AdminUsersPage /></ProtectedRoute>}
          />
          <Route
            path="/admin/medicines"
            element={<ProtectedRoute roles={['ADMIN']}><AdminMedicinesPage /></ProtectedRoute>}
          />
        </Route>

        {/* Fallback */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  )
}
