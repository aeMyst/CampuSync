import { createBrowserRouter, Navigate } from "react-router-dom";

import { ProtectedRoute } from "@/components/common/ProtectedRoute";
import AdminLayout from "@/components/layout/AdminLayout";
import MainAppLayout from "@/components/layout/MainAppLayout";

import AdminDashboard from "../pages/admin/AdminDashboard";
import ActivityHistoryPage from "../pages/admin/ActivityHistoryPage";
import ExecClubDashboard from "../pages/exec/ExecClubDashboard";
import ExecDashboard from "../pages/exec/ExecDashboard";
import ForgotPasswordPage from "../pages/general/ForgotPasswordPage";
import ResetPasswordPage from "../pages/general/ResetPasswordPage";
import About from "../pages/general/about";
import FAQ from "../pages/general/faq";
import Landing from "../pages/general/landing";
import Login from "../pages/general/login";
import Register from "../pages/general/register";
import UniversityPending from "../pages/general/UniversityPending";
import UniversityRequest from "../pages/general/UniversityRequest";
import VerifyEmailPage from "../pages/general/VerifyEmailPage";
import Announcements from "../pages/student/Announcements";
import ClubProfile from "../pages/student/ClubProfile";
import Explore from "../pages/student/Explore";
import GlobalCalendar from "../pages/student/GlobalCalendar";
import Following from "../pages/student/Following";
import MyClubs from "../pages/student/MyClubs";
import PersonalCalendar from "../pages/student/PersonalCalendar";
import StudentSettings from "../pages/student/Settings";
import Dashboard from "../pages/su/Dashboard";
import Settings from "../pages/su/Settings";

export const router = createBrowserRouter([
  { path: "/", element: <Landing /> },
  {
    path: "/login",
    element: (
      <ProtectedRoute guestOnly>
        <Login />
      </ProtectedRoute>
    ),
  },
  {
    path: "/register",
    element: (
      <ProtectedRoute guestOnly>
        <Register />
      </ProtectedRoute>
    ),
  },
  {
    // Wrapped in guestOnly so an already-authenticated user who clicks a stale
    // reset link in their inbox is redirected to their home page instead of
    // seeing a confusing "enter email" form.
    path: "/forgot-password",
    element: (
      <ProtectedRoute guestOnly>
        <ForgotPasswordPage />
      </ProtectedRoute>
    ),
  },
  // /reset-password is public — no auth check, token is in the URL
  { path: "/reset-password", element: <ResetPasswordPage /> },
  { path: "/about", element: <About /> },
  { path: "/faq", element: <FAQ /> },
  // /verify-email is intentionally public — the user has no JWT yet when they land here.
  { path: "/verify-email", element: <VerifyEmailPage /> },
  // /university-request is intentionally public — the OTP flow creates the account,
  // so the user doesn’t have a JWT yet when they land here.
  { path: "/university-request", element: <UniversityRequest /> },
  {
    // /university-pending requires auth: the user must be logged in (credentials sent
    // via email) but their university hasn’t been approved yet.
    path: "/university-pending",
    element: (
      <ProtectedRoute>
        <UniversityPending />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin",
    element: (
      <ProtectedRoute adminOnly>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: (
          <Navigate
            to="/admin/dashboard"
            replace
          />
        ),
      },
      { path: "dashboard", element: <AdminDashboard /> },
      { path: "activity", element: <ActivityHistoryPage /> },
    ],
  },
  {
    element: (
      <ProtectedRoute>
        <MainAppLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: "/student/following", element: <Following /> },
      { path: "/student/announcements", element: <Announcements /> },
      {
        path: "/student/global-calendar",
        element: <GlobalCalendar />,
      },
      {
        path: "/student/my-calendar",
        element: <PersonalCalendar />,
      },
      { path: "/student/explore", element: <Explore /> },
      { path: "/student/my-clubs", element: <MyClubs /> },
      { path: "/student/settings", element: <StudentSettings /> },
      { path: "/student/club/:clubId", element: <ClubProfile /> },
      {
        path: "/su",
        element: <ProtectedRoute suOnly />,
        children: [
          { path: "dashboard", element: <Dashboard /> },
          { path: "settings", element: <Settings /> },
        ],
      },
      {
        path: "/exec",
        element: <ProtectedRoute execOnly />,
        children: [
          { path: "dashboard", element: <ExecDashboard /> },
          { path: "club/:clubId", element: <ExecClubDashboard /> },
        ],
      },
      {
        path: "*",
        element: (
          <Navigate
            to="/student/following"
            replace
          />
        ),
      },
    ],
  },
]);
