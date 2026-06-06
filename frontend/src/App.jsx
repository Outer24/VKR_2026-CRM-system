import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { MainLayout } from './components/layout/MainLayout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ApplicantsListPage } from './pages/ApplicantsListPage';
import { ApplicantCardPage } from './pages/ApplicantCardPage';
import { ApplicantFormPage } from './pages/ApplicantFormPage';
import { ApplicationFormPage } from './pages/ApplicationFormPage';
import { ApplicationsListPage } from './pages/ApplicationsListPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { ReportsPage } from './pages/ReportsPage';
import { ProgramsPage } from './pages/ProgramsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { UsersPage } from './pages/UsersPage';
import { ROLES } from './constants/roles';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="applicants" element={<ApplicantsListPage />} />
            <Route
              path="applicants/new"
              element={
                <ProtectedRoute roles={[ROLES.OPERATOR, ROLES.MANAGER, ROLES.ADMIN]}>
                  <ApplicantFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="applicants/:id/edit"
              element={
                <ProtectedRoute roles={[ROLES.OPERATOR, ROLES.MANAGER, ROLES.ADMIN]}>
                  <ApplicantFormPage />
                </ProtectedRoute>
              }
            />
            <Route path="applicants/:id" element={<ApplicantCardPage />} />
            <Route
              path="applicants/:applicantId/applications/new"
              element={
                <ProtectedRoute roles={[ROLES.MANAGER, ROLES.ADMIN]}>
                  <ApplicationFormPage />
                </ProtectedRoute>
              }
            />
            <Route path="applications" element={<ApplicationsListPage />} />
            <Route
              path="applications/new"
              element={
                <ProtectedRoute roles={[ROLES.MANAGER, ROLES.ADMIN]}>
                  <ApplicationFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="documents"
              element={
                <ProtectedRoute roles={[ROLES.OPERATOR, ROLES.MANAGER, ROLES.ADMIN]}>
                  <DocumentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="payments"
              element={
                <ProtectedRoute roles={[ROLES.MANAGER, ROLES.ACCOUNTANT, ROLES.ADMIN]}>
                  <PaymentsPage />
                </ProtectedRoute>
              }
            />
            <Route path="reports" element={<ReportsPage />} />
            <Route
              path="notifications"
              element={
                <ProtectedRoute roles={[ROLES.OPERATOR, ROLES.MANAGER, ROLES.ADMIN]}>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="programs"
              element={
                <ProtectedRoute roles={[ROLES.ADMIN]}>
                  <ProgramsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="users"
              element={
                <ProtectedRoute roles={[ROLES.ADMIN]}>
                  <UsersPage />
                </ProtectedRoute>
              }
            />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
