import { createBrowserRouter, Navigate } from "react-router-dom";

import { ProtectedRoute } from "../components/common/ProtectedRoute";
import AdminLayout from "../components/layout/AdminLayout";
import MainAppLayout from "../components/layout/MainAppLayout";

import Activity from "../pages/admin/Activity";
import AdminDashboard from "../pages/admin/AdminDashboard";
import Requests from "../pages/admin/Requests";
import Universities from "../pages/admin/Universities";
import About from "../pages/general/about";
import FAQ from "../pages/general/faq";
import Landing from "../pages/general/landing";
import Login from "../pages/general/login";
import Register from "../pages/general/register";
import UniversityRequest from "../pages/general/university-request";
import ClubProfile from "../pages/student/ClubProfile";
import Explore from "../pages/student/Explore";
import GlobalCalendar from "../pages/student/GlobalCalendar";
import Home from "../pages/student/Home";
import MyClubs from "../pages/student/MyClubs";
import PersonalCalendar from "../pages/student/PersonalCalendar";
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
  { path: "/about", element: <About /> },
  { path: "/faq", element: <FAQ /> },
  { path: "/university-request", element: <UniversityRequest /> },
  {
    path: "/admin",
    element: (
      <ProtectedRoute adminOnly>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/admin/dashboard" replace /> },
      { path: "dashboard", element: <AdminDashboard /> },
      { path: "activity", element: <Activity /> },
      { path: "universities", element: <Universities /> },
      { path: "requests", element: <Requests /> },
    ],
  },
  {
    element: (
      <ProtectedRoute>
        <MainAppLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: "/student/following", element: <Home /> },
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
      { path: "/student/club/:clubId", element: <ClubProfile /> },
      { path: "/su/dashboard", element: <Dashboard /> },
      { path: "/su/settings", element: <Settings /> },
      {
        path: "*",
        element: <Navigate to="/student/following" replace />,
      },
    ],
  },
]);
