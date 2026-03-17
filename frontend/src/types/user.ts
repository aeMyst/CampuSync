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
