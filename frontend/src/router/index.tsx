import { createBrowserRouter } from "react-router-dom";
import SidebarLayout from "../components/layout/SidebarLayout";
import AdminLayout from "../components/layout/AdminLayout";

import Landing from "../pages/general/landing";
import Login from "../pages/general/login";
import Register from "../pages/general/register";
import About from "../pages/general/about";
import FAQ from "../pages/general/faq";
import UniversityRequest from "../pages/general/university-request";
import MyClubs from "../pages/student/MyClubs";

export const router = createBrowserRouter([
  { path: "/", element: <Landing /> },
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },
  { path: "/about", element: <About /> },
  { path: "/faq", element: <FAQ /> },
  { path: "/university-request", element: <UniversityRequest /> },
  {
    element: <SidebarLayout />,
    children: [
      { path: "/student/my-clubs", element: <MyClubs /> },
      { path: "/student/*", element: null },
      { path: "/exec/*", e1ement: null },
      { path: "/su/*", element: null },
    ],
  },
  {
    element: <AdminLayout />,
    children: [{ path: "/admin/*", element: null }],
  },
]);