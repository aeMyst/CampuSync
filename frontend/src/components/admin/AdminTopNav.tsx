import logoSrc from "@/assets/campusync-logo.svg";
import { Link, useLocation } from "react-router-dom";

const navLinks = [
  { label: "Dashboard", path: "/admin/dashboard" },
  { label: "Activity", path: "/admin/activity" },
  { label: "Universities", path: "/admin/universities" },
  { label: "Domains", path: "/admin/domains" },
  { label: "Requests", path: "/admin/requests" },
];

export default function AdminTopNav() {
  const { pathname } = useLocation();

  return (
    <header className="flex w-full items-center bg-white px-6">
      <div className="flex items-center">
        <Link to="/admin/dashboard">
          <img src={logoSrc} alt="CampuSync Logo" className="h-22 w-auto" />
        </Link>
      </div>

      <div className="ml-auto flex items-center gap-8">
        <nav className="flex items-center gap-2">
          {navLinks.map(({ label, path }) => {
            const isActive = pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`px-3 py-2 text-base rounded-t-md transition-colors hover:bg-admin-accent/10 ${
                  isActive
                    ? "text-admin-accent border-b-3 border-admin-accent"
                    : "text-gray-500"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <span className="text-xl font-bold text-admin-accent">ADMIN</span>
      </div>
    </header>
  );
}
