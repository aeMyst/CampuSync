import { Navigate, useParams } from "react-router-dom";

import ClubDashboard from "@/components/exec/ClubDashboard";

export default function ExecClubDashboard() {
  const { clubId } = useParams<{ clubId: string }>();

  if (!clubId) {
    return <Navigate to="/student/following" replace />;
  }

  return <ClubDashboard clubId={clubId} />;
}
