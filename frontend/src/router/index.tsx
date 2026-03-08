import { createBrowserRouter } from "react-router-dom";
import SidebarLayout from "../components/layout/SidebarLayout";
import AdminLayout from "../components/layout/AdminLayout";

export const router = createBrowserRouter([
  { path: "/login", element: null },
  { path: "/register", element: null },
  {
    element: <SidebarLayout />,
    children: [
      { path: "/student/*", element: null },
      { path: "/exec/*", element: null },
      { path: "/su/*", element: null },
    ],
  },
  {
    element: <AdminLayout />,
    children: [{ path: "/admin/*", element: null }],
  },
]);
