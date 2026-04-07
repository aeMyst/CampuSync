/** GET /api/posts/{id}/rsvp/count */
export interface RsvpCountResponse {
  rsvpCount: number
}

/** GET /api/users/me/rsvps */
export interface UserRsvpsResponse {
  postIds: string[]
}

/** GET /api/posts/{id}/rsvp/attendees */
export interface RsvpAttendeeDto {
  userId: string
  firstName: string
  lastName: string | null
  avatarUrl: string | null
}

/** GET /api/clubs/{id}/posts/top-rsvp */
export interface TopRsvpPost {
  postId: string
  title: string
  rsvpCount: number
  maxAttendees: number | null
}
