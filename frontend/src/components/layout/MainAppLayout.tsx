import { useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import Navbar from "@/components/common/NavBar";
import TopNav, { type UserRole } from "@/components/common/TopNav";
import SUNavBar from "@/components/su/NavBar";
import { PersonalCalendarProvider } from "@/context/PersonalCalendarContext";
import { useRole } from "@/context/RoleContext";

// student / exec / su shell: top nav, sidebar, calendar provider, <Outlet /> for child routes
export default function MainAppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { role, setRole } = useRole();

  useEffect(() => {
    if (location.pathname.startsWith("/su")) {
      setRole("Student Union");
      return;
    }
    if (location.pathname.startsWith("/exec")) {
      setRole("Executive");
      return;
    }
    if (location.pathname.startsWith("/student")) {
      setRole("Student");
    }
  }, [location.pathname, setRole]);

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);

    if (nextRole === "Student Union") {
      navigate("/su/dashboard");
      return;
    }

    navigate("/student/following");
  };

  const ActiveNav = role === "Student Union" ? SUNavBar : Navbar;

  return (
    <div className="flex h-screen flex-col">
      <TopNav role={role} onRoleChange={handleRoleChange} />

      <div className="flex flex-1 overflow-hidden">
        <ActiveNav />
        <PersonalCalendarProvider>
          <main className="flex-1 overflow-y-scroll overflow-x-hidden px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20">
            <Outlet />
          </main>
        </PersonalCalendarProvider>
      </div>
    </div>
  );
}
