// Backend enum: CLUB_PRESIDENT, CLUB_EXEC, CLUB_MEMBER
// FOLLOWING is a frontend-only extension — never sent to/received from the backend
export const ClubMembershipRole = {
  CLUB_PRESIDENT: "CLUB_PRESIDENT",
  CLUB_EXEC: "CLUB_EXEC",
  CLUB_MEMBER: "CLUB_MEMBER",
} as const;
export type ClubMembershipRole =
  | (typeof ClubMembershipRole)[keyof typeof ClubMembershipRole]
  | "FOLLOWING";

// Backend enum: PENDING, APPROVED, DENIED
export const ApprovalStatus = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  DENIED: "DENIED",
} as const;
export type ApprovalStatus = (typeof ApprovalStatus)[keyof typeof ApprovalStatus];

// Matches ClubResponseDto
export interface Club {
  id: string;
  name: string;
  logoUrl?: string;
  memberCount?: number;
  role: ClubMembershipRole;
}
