// Backend enum: CLUB_PRESIDENT, CLUB_EXEC, CLUB_MEMBER
// FOLLOWING is a frontend-only extension — never sent to/received from the backend
export const ClubMembershipRole = {
  CLUB_PRESIDENT: "CLUB_PRESIDENT",
  CLUB_EXEC: "CLUB_EXEC",
  CLUB_MEMBER: "CLUB_MEMBER",
} as const;
export type ClubMembershipRole = (typeof ClubMembershipRole)[keyof typeof ClubMembershipRole] | "FOLLOWING";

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
  acronym?: string;
  description: string | null;
  studentUnionId: string;
  status: ApprovalStatus;
  requestedUserId: string;
  denyReason: string | null;
  discordUrl: string | null;
  linkedinUrl: string | null;
  instagramUrl: string | null;
  externalUrl: string | null;
  // Optional frontend-only extras kept for ClubCard backward compatibility
  logoUrl?: string;
  // bannerUrl is included in ClubResponseDto and carries a ?v=timestamp suffix set
  // at upload time. This means React re-renders with a new URL on every upload,
  // which busts the browser cache without needing a hard refresh.
  bannerUrl?: string;
  role?: ClubMembershipRole;
}

// POST /clubs
export interface CreateClubRequest {
  name: string;
  acronym?: string;
  description?: string;
  studentUnionId: string;
  discordUrl?: string;
  instagramUrl?: string;
  externalUrl?: string;
}

// 201 response from POST /clubs
export interface CreateClubResponse {
  id: string;
  name: string;
  acronym?: string;
  status: ApprovalStatus;
}

// 200 response from PATCH /clubs/{id}/approve
export interface ApproveClubResponse {
  id: string;
  name: string;
  studentUnionId: string;
  status: ApprovalStatus;
}

// PATCH /clubs/{id}/deny body
export interface DenyClubRequest {
  reason: string;
}

// 200 response from PATCH /clubs/{id}/deny
export interface DenyClubResponse {
  id: string;
  name: string;
  studentUnionId: string;
  status: ApprovalStatus;
  denyReason: string;
}

// POST /clubs/{id}/transfer-president body
export interface TransferPresidentRequest {
  newPresidentUserId: string;
}

// 200 response from POST /clubs/{id}/transfer-president
export interface TransferPresidentResponse {
  membershipId: string;
  clubId: string;
  userId: string;
  role: ClubMembershipRole;
}

// POST /clubs/{id}/members body
export interface AddClubMemberRequest {
  userId: string;
  role: ClubMembershipRole;
}

// 201 response from POST /clubs/{id}/members
export interface AddClubMemberResponse {
  clubId: string;
  userId: string;
  role: ClubMembershipRole;
}

// 200 response from DELETE /clubs/{id}/members/{userId}
export interface RemoveClubMemberResponse {
  clubId: string;
  userId: string;
}

// GET /clubs/{id}/allmembers — matches ClubMemberResponseDto
export interface ClubMemberResponse {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  role: Exclude<ClubMembershipRole, "FOLLOWING">;
}

// GET /api/clubs/{id}/members/growth - matches ClubMemberGrowthResponseDto
export interface ClubMemberGrowthResponse {
  newMemberCount: number;
}

// POST /clubs/{id}/follow, DELETE /clubs/{id}/follow - matches ClubFollowersResponseDto
export interface ClubFollowersResponse {
  members: ClubMemberResponse[];
  memberCount: number;
}

// PATCH /clubs/{id}/links body
export interface UpdateClubLinksRequest {
  discordUrl?: string;
  linkedinUrl?: string;
  instagramUrl?: string;
  externalUrl?: string;
  description?: string;
}

// PATCH /clubs/{id}/members/{userId} body
export interface UpdateClubMemberRoleRequest {
  role: Exclude<ClubMembershipRole, "FOLLOWING">;
}

// 200 response from PATCH /clubs/{id}/members/{userId}
export interface UpdateClubMemberRoleResponse {
  clubId: string;
  userId: string;
  role: Exclude<ClubMembershipRole, "FOLLOWING">;
}
