import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import GoogleAuthPage from './pages/GoogleAuthPage';
import DashboardPage from './pages/DashboardPage';
import CoursesPage from './pages/CoursesPage';
import CourseDetailPage from './pages/CourseDetailPage';
import ContestsPage from './pages/ContestsPage';
import ContestDetailPage from './pages/ContestDetailPage';
import PreContestQuizPage from './pages/PreContestQuizPage';
import ArenaPage from './pages/ArenaPage';
import QuizzesPage from './pages/QuizzesPage';
import MySubmissionsPage from './pages/MySubmissionsPage';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-canvas text-text-secondary flex items-center justify-center text-sm">
        Loading workspace...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function ExitFullscreenOutsideArena() {
  const { pathname } = useLocation();
  useEffect(() => {
    const isAttempt = /^\/contests\/[^/]+\/(quiz|arena)(\/|$)/.test(pathname);
    if (!isAttempt && document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ExitFullscreenOutsideArena />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/bms-lms" element={<LandingPage />} />
          <Route path="/bms-lms/login" element={<Navigate to="/login" replace />} />
          <Route path="/bmslms" element={<Navigate to="/" replace />} />
          <Route path="/login" element={<AuthPage initialMode="signin" />} />
          <Route path="/signup" element={<AuthPage initialMode="signup" />} />
          <Route path="/auth/google" element={<GoogleAuthPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses"
            element={
              <ProtectedRoute>
                <CoursesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses/:courseId"
            element={
              <ProtectedRoute>
                <CourseDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quizzes"
            element={
              <ProtectedRoute>
                <QuizzesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-submissions"
            element={
              <ProtectedRoute>
                <MySubmissionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/contests"
            element={
              <ProtectedRoute>
                <ContestsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/contests/:contestId"
            element={
              <ProtectedRoute>
                <ContestDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/contests/:contestId/quiz"
            element={
              <ProtectedRoute>
                <PreContestQuizPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/contests/:contestId/arena"
            element={
              <ProtectedRoute>
                <ArenaPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/contests/:contestId/arena/:problemCode"
            element={
              <ProtectedRoute>
                <ArenaPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

