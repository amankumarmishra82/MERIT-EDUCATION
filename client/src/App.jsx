import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { SiteSettingsProvider } from './contexts/SiteSettingsContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminLayout } from './layouts/AdminLayout';

// Public & Auth Pages
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { MaterialsPage } from './pages/MaterialsPage';
import { MaterialDetailPage } from './pages/MaterialDetailPage';
import { QuizzesPage } from './pages/QuizzesPage';
import { QuizInstructionsPage } from './pages/QuizInstructionsPage';
import { QuizAttemptPage } from './pages/QuizAttemptPage';
import { QuizResultPage } from './pages/QuizResultPage';
import { UpdatesPage } from './pages/UpdatesPage';
import { UpdateDetailPage } from './pages/UpdateDetailPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';

// Student Dashboard
import { StudentDashboardPage } from './pages/StudentDashboardPage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminMaterialsPage } from './pages/admin/AdminMaterialsPage';
import { AdminMaterialFormPage } from './pages/admin/AdminMaterialFormPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminAnnouncementsPage } from './pages/admin/AdminAnnouncementsPage';
import { AdminQuizzesPage } from './pages/admin/AdminQuizzesPage';
import { AdminQuizFormPage } from './pages/admin/AdminQuizFormPage';
import { AdminQuizQuestionsPage } from './pages/admin/AdminQuizQuestionsPage';
import { AdminQuizResultsPage } from './pages/admin/AdminQuizResultsPage';
import { AdminStudentsPage } from './pages/admin/AdminStudentsPage';
import { AdminTeacherProfilePage } from './pages/admin/AdminTeacherProfilePage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SiteSettingsProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Website Layout */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/materials" element={<MaterialsPage />} />
                <Route path="/materials/:slug" element={<MaterialDetailPage />} />
                <Route path="/quizzes" element={<QuizzesPage />} />
                <Route path="/quizzes/:id" element={<QuizInstructionsPage />} />
                <Route path="/quizzes/:id/instructions" element={<QuizInstructionsPage />} />
                <Route
                  path="/quizzes/:id/result/:attemptId"
                  element={
                    <ProtectedRoute>
                      <QuizResultPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/updates" element={<UpdatesPage />} />
                <Route path="/updates/:id" element={<UpdateDetailPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/verify-email" element={<VerifyEmailPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="/terms" element={<TermsPage />} />

                {/* Student Dashboard */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['STUDENT', 'TEACHER_ADMIN', 'OWNER_ADMIN']}>
                      <StudentDashboardPage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              {/* Dedicated distraction-free Quiz Attempt Route */}
              <Route
                path="/quizzes/:id/attempt"
                element={
                  <ProtectedRoute>
                    <QuizAttemptPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Panel Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['OWNER_ADMIN', 'TEACHER_ADMIN']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboardPage />} />
                <Route path="materials" element={<AdminMaterialsPage />} />
                <Route path="materials/new" element={<AdminMaterialFormPage />} />
                <Route path="materials/:id/edit" element={<AdminMaterialFormPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="announcements" element={<AdminAnnouncementsPage />} />
                <Route path="quizzes" element={<AdminQuizzesPage />} />
                <Route path="quizzes/create" element={<AdminQuizFormPage />} />
                <Route path="quizzes/:id/edit" element={<AdminQuizFormPage />} />
                <Route path="quizzes/:id/questions" element={<AdminQuizQuestionsPage />} />
                <Route path="quizzes/:id/results" element={<AdminQuizResultsPage />} />
                <Route path="students" element={<AdminStudentsPage />} />
                <Route path="teacher-profile" element={<AdminTeacherProfilePage />} />
                <Route
                  path="settings"
                  element={
                    <ProtectedRoute allowedRoles={['OWNER_ADMIN']}>
                      <AdminSettingsPage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </SiteSettingsProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
