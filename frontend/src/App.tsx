import { RouterProvider } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { RoleProvider } from "./context/RoleContext";
import { router } from "./router";

export default function App() {
  return (
    <AuthProvider>
      <RoleProvider>
        <RouterProvider router={router} />
      </RoleProvider>
    </AuthProvider>
  );
}
