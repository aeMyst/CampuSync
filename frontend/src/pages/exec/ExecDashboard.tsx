import { Link, Navigate } from "react-router-dom";

import ClubDashboard from "@/components/exec/ClubDashboard";
import { getExecClubs, useUserMemberships } from "@/hooks/user/useUserMemberships";
import { Loader2 } from "lucide-react";

export default function ExecDashboard() {
  const { data, isFetching } = useUserMemberships();

  if (isFetching && !data) {
    return (
      <div className="flex min-h-screen items-center justify-center" role="status">
        <Loader2 className="h-10 w-10 animate-spin text-university-accent" aria-hidden />
      </div>
    );
  }

  if (!data) {
    return <Navigate to="/student/following" replace />;
  }

  const execClubs = getExecClubs(data);

  if (execClubs.length === 0) {
    return <Navigate to="/student/following" replace />;
  }

  if (execClubs.length === 1) {
    return <ClubDashboard clubId={execClubs[0].clubId} />;
  }

  return (
    <div className="space-y-4 p-6">
      <h1 className="text-xl font-semibold text-university-accent">Your Clubs</h1>
      <ul className="space-y-2">
        {execClubs.map((club) => (
          <li key={club.clubId}>
            <Link
              to={`/exec/club/${club.clubId}`}
              className="text-university-accent underline hover:opacity-80"
            >
              {club.clubName}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
