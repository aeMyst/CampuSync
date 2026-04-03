import { type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "@/context/AuthContext";
import type { AuthUserRole } from "@/types/authUser";

const PATH_LOGIN = "/login";
const PATH_STUDENT_HOME = "/student/following";
const PATH_ADMIN_HOME = "/admin/dashboard";
const PATH_UNIVERSITY_PENDING = "/university-pending";

function destinationForRole(role: AuthUserRole): string {
  return role === "ADMIN" ? PATH_ADMIN_HOME : PATH_STUDENT_HOME;
}

function FullPageLoading() {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background text-university-accent"
      role="status"
      aria-live="polite"
    >
      <Loader2
        className="h-10 w-10 animate-spin"
        aria-hidden
      />
      <p className="text-sm font-medium text-muted-foreground">Loading…</p>
    </div>
  );
}

function renderContent(children?: ReactNode) {
  if (children !== undefined) {
    return <>{children}</>;
  }
  return <Outlet />;
}

export type ProtectedRouteProps = {
  children?: ReactNode;
  // require ADMIN; others go to student home
  adminOnly?: boolean;
  // login/register: authed users redirect to role home; use with <Outlet /> for nested routes
  guestOnly?: boolean;
};

export function ProtectedRoute({ children, adminOnly = false, guestOnly = false }: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading, universityApprovalStatus } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <FullPageLoading />;
  }

  if (guestOnly) {
    if (isAuthenticated && user) {
      return (
        <Navigate
          to={destinationForRole(user.role)}
          replace
          state={{ from: location }}
        />
      );
    }
    return renderContent(children);
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to={PATH_LOGIN}
        replace
        state={{ from: location }}
      />
    );
  }

  if (!guestOnly && user?.role !== "ADMIN" && (universityApprovalStatus === "PENDING" || universityApprovalStatus === "DENIED") && location.pathname !== PATH_UNIVERSITY_PENDING) {
    return (
      <Navigate
        to={PATH_UNIVERSITY_PENDING}
        replace
      />
    );
  }

  if (adminOnly && user?.role !== "ADMIN") {
    return (
      <Navigate
        to={PATH_STUDENT_HOME}
        replace
      />
    );
  }

  return renderContent(children);
}
