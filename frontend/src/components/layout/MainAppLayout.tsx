import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Navbar from "@/components/common/NavBar";
import TopNav, { type UserRole } from "@/components/common/TopNav";
import { PersonalCalendarProvider } from "@/context/PersonalCalendarContext";
import { useRole } from "@/context/RoleContext";

// student / exec / su shell: top nav, sidebar, calendar provider, <Outlet /> for child routes
export default function MainAppLayout() {
  const location = useLocation();
  const { role, setRole, canBeExec, canBeSU } = useRole();
  const navReloadTs =
    (location.state as { navReloadTs?: number } | null)?.navReloadTs ?? 0;

  useEffect(() => {
    if (location.pathname.startsWith("/su") && canBeSU) {
      setRole("Student Union");
      return;
    }
    if (location.pathname.startsWith("/exec") && canBeExec) {
      setRole("Executive");
      return;
    }
    if (location.pathname.startsWith("/student")) {
      setRole("Student");
    }
  }, [location.pathname, setRole, canBeExec, canBeSU]);

  const handleRoleChange = (nextRole: UserRole) => {
    // Navigation is handled by TopNav; setRole is applied via RoleContext
    void nextRole;
  };

  const ActiveNav = Navbar;

  return (
    <div className="flex h-screen flex-col">
      <TopNav role={role} onRoleChange={handleRoleChange} />

      <div className="flex flex-1 overflow-hidden">
        <ActiveNav />
        <PersonalCalendarProvider>
          <main className="flex-1 overflow-y-scroll overflow-x-hidden px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20">
            <Outlet key={`${location.pathname}-${navReloadTs}`} />
          </main>
        </PersonalCalendarProvider>
      </div>
    </div>
  );
}
