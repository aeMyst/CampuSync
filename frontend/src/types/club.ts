export type ClubMembershipRole =
  | "CLUB_PRESIDENT"
  | "CLUB_EXEC"
  | "CLUB_MEMBER"
  | "FOLLOWING";

export interface Club {
  id: string;
  name: string;
  logoUrl?: string;
  memberCount?: number;
  role: ClubMembershipRole;
}
