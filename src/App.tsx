import { Routes, Route, Navigate } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import ProfileSetupPage from "./pages/ProfileSetupPage";
import FeedPage from "./pages/FeedPage";
import StoriesPage from "./pages/StoriesPage";
import MessengerPage from "./pages/MessengerPage";
import AdminPage from "./pages/AdminPage";
import ReportsPage from "./pages/ReportsPage";
import PointsPage from "./pages/PointsPage";
import NotFoundPage from "./pages/NotFoundPage";

function App() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#00FFFF] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="neon-text text-xl font-bold">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  const needsProfileSetup =
    isAuthenticated &&
    user &&
    (!user.profileComplete || !user.age || !user.avatar);

  return (
    <div dir="rtl" className="min-h-screen bg-[#050505]">
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/dashboard"
          element={
            isAuthenticated ? (
              needsProfileSetup ? (
                <Navigate to="/profile-setup" replace />
              ) : (
                <DashboardPage />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/profile-setup"
          element={
            isAuthenticated ? <ProfileSetupPage /> : <Navigate to="/login" replace />
          }
        />
        <Route
          path="/feed"
          element={
            isAuthenticated && !needsProfileSetup ? (
              <FeedPage />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/stories"
          element={
            isAuthenticated && !needsProfileSetup ? (
              <StoriesPage />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/messenger"
          element={
            isAuthenticated && !needsProfileSetup ? (
              <MessengerPage />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/messenger/:userId"
          element={
            isAuthenticated && !needsProfileSetup ? (
              <MessengerPage />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/admin-panel"
          element={
            isAuthenticated && user?.role === "admin" ? (
              <AdminPage />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/reports"
          element={
            isAuthenticated && user?.role === "admin" ? (
              <ReportsPage />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/points"
          element={
            isAuthenticated && !needsProfileSetup ? <PointsPage /> : <Navigate to="/login" replace />
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
}

export default App;
