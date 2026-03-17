import logoSrc from "@/assets/campusync-logo.svg";
import { Link, useLocation } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const navLinks = [
  { label: "Dashboard", path: "/admin/dashboard" },
  { label: "Activity", path: "/admin/activity" },
  { label: "Universities", path: "/admin/universities" },
  { label: "Domains", path: "/admin/domains" },
  { label: "Requests", path: "/admin/requests" },
];

export default function AdminTopNav() {
  const { pathname } = useLocation();
  const [isHovered, setIsHovered] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const adminButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isConfirming) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (adminButtonRef.current && !adminButtonRef.current.contains(e.target as Node)) {
        setIsConfirming(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [isConfirming]);

  const handleAdminClick = () => {
    if (isConfirming) {
      // TODO: call logout from AuthContext and redirect to /login once auth is set up
      setIsConfirming(false);
    } else {
      setIsConfirming(true);
    }
  };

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

        <div className="flex w-[7rem] shrink-0 justify-end">
          <button
            ref={adminButtonRef}
            type="button"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={handleAdminClick}
            className={`flex flex-nowrap items-center gap-2 transition-all duration-300 ${
              isConfirming
                ? "rounded-full bg-admin-accent px-4 py-1 text-lg font-bold text-white"
                : "text-xl font-bold text-admin-accent"
            }`}
          >
            <span className="whitespace-nowrap">{isConfirming ? "Log out?" : "ADMIN"}</span>
            {!isConfirming && (
              <span className="flex h-5 w-5 shrink-0 items-center overflow-hidden">
                <LogOut
                  className={`h-5 w-5 text-admin-accent transition-all duration-300 ${
                    isHovered ? "translate-x-0 opacity-100" : "translate-x-4 opacity-0"
                  }`}
                />
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
