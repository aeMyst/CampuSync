export type ClubRole = "CLUB_PRESIDENT" | "CLUB_EXEC" | "CLUB_MEMBER"

export interface User {
	id: string
	name: string
	email?: string
	profileImageUrl?: string
}

export interface Executive extends User {
	position: string
	role: ClubRole
	permissions?: {
		canCreatePosts: boolean
		canEditPosts: boolean
	}
}

/** Matches backend UserRole (ADMIN, USER). */
export const UserRole = {
	ADMIN: "ADMIN",
	USER: "USER",
} as const

export type UserRole = (typeof UserRole)[keyof typeof UserRole]

/** GET/PATCH profile — matches GetUserProfileResponse / UpdateProfileResponse */
export interface UserProfile {
	userId: string
	firstName: string
	lastName: string | null
	email: string
	role: UserRole
	avatarUrl: string | null
}

export type UpdateProfileResponse = UserProfile

/** PATCH /api/users/me — matches UpdateProfileRequest (partial updates) */
export interface UpdateProfileRequest {
	firstName?: string | null
	lastName?: string | null
	email?: string | null
}

/** PATCH /api/users/me/password */
export interface ChangePasswordRequest {
	currentPassword: string
	newPassword: string
}

/** PUT /api/users/me/avatar — backend returns a map with avatarUrl */
export interface UploadAvatarResponse {
	avatarUrl: string
}

export interface ClubMembershipEntry {
	clubId: string
	clubName: string
	role: string
}

export interface SuMembershipEntry {
	suId: string
	suName: string
	role: string
}

/** GET /api/users/me/memberships — matches UserMembershipsResponse */
export interface UserMembershipsResponse {
	clubMemberships: ClubMembershipEntry[]
	suMemberships: SuMembershipEntry[]
}
