import { Navigate, useParams } from "react-router-dom";

import ClubProfile from "@/pages/student/ClubProfile";

export default function ExecClubDashboard() {
  const { clubId } = useParams<{ clubId: string }>();

  if (!clubId) {
    return <Navigate to="/student/following" replace />;
  }

  return <ClubProfile />;
}
