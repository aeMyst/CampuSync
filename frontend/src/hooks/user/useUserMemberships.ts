import { useQuery } from "@tanstack/react-query";

import { getMemberships } from "@/api/user/userApi";
import { useAuth } from "@/context/AuthContext";
import type { ClubMembershipEntry, UserMembershipsResponse } from "@/types/user";

export function useUserMemberships() {
  const { isAuthenticated, user } = useAuth();
  return useQuery({
    queryKey: ["memberships", "me"],
    queryFn: getMemberships,
    staleTime: 5 * 60_000,
    enabled: isAuthenticated && user?.role !== "ADMIN",
  });
}

export function isClubExecOrPresident(memberships: UserMembershipsResponse): boolean {
  return memberships.clubMemberships.some(
    (m) => m.role === "CLUB_EXEC" || m.role === "CLUB_PRESIDENT",
  );
}

export function isSUExecOrPresident(memberships: UserMembershipsResponse): boolean {
  return memberships.suMemberships.some(
    (m) => m.role === "SU_EXEC" || m.role === "SU_PRESIDENT",
  );
}

export function getExecClubs(memberships: UserMembershipsResponse): ClubMembershipEntry[] {
  return memberships.clubMemberships.filter(
    (m) => m.role === "CLUB_EXEC" || m.role === "CLUB_PRESIDENT",
  );
}
