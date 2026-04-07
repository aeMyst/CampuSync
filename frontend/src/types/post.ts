export const PostStatus = {
  DRAFT: "DRAFT",
  SCHEDULED: "SCHEDULED",
  PUBLISHED: "PUBLISHED",
  EXPIRED: "EXPIRED",
} as const
export type PostStatus = (typeof PostStatus)[keyof typeof PostStatus]

export const PostOwnerType = {
  SU: "SU",
  CLUB: "CLUB",
} as const
export type PostOwnerType = (typeof PostOwnerType)[keyof typeof PostOwnerType]

export const PostRecurrenceType = {
  NONE: "NONE",
  DAILY: "DAILY",
  WEEKLY: "WEEKLY",
  MONTHLY: "MONTHLY",
} as const
export type PostRecurrenceType = (typeof PostRecurrenceType)[keyof typeof PostRecurrenceType]

export interface Post {
  id: string
  ownerType: PostOwnerType
  ownerId: string
  authorId: string
  title: string
  content: string
  announceAt: string | null
  status: PostStatus
  links: string[] | null
  recurrenceType: PostRecurrenceType | null
  recurrenceInterval: number | null
  recurrenceEndAt: string | null
  parentPostId: string | null
  createdAt: string
  updatedAt: string
  eventDate: string | null
  eventStartAt: string | null
  eventEndAt: string | null
  location: string | null
  maxAttendees: number | null
}

export interface CreatePostRequest {
  title: string
  content: string
  status: PostStatus
  announceAt?: string | null
  links?: string[] | null
  recurrenceType?: PostRecurrenceType | null
  recurrenceInterval?: number | null
  recurrenceEndAt?: string | null
  eventDate?: string | null
  eventStartAt?: string | null
  eventEndAt?: string | null
  location?: string | null
}

export interface UpdatePostRequest {
  title?: string | null
  content?: string | null
  announceAt?: string | null
  links?: string[] | null
  status?: PostStatus | null
  recurrenceType?: PostRecurrenceType | null
  recurrenceInterval?: number | null
  recurrenceEndAt?: string | null
  eventDate?: string | null
  eventStartAt?: string | null
  eventEndAt?: string | null
  location?: string | null
}

export interface Comment {
  id: string
  postId: string
  authorId: string
  authorName: string
  authorAvatarUrl: string | null
  parentCommentId: string | null
  content: string
  createdAt: string
}

export interface CreateCommentRequest {
  content: string
  parentCommentId?: string | null
}

export interface ReactionSummary {
  emoji: string
  count: number
  didReact: boolean
}

export interface AddReactionRequest {
  emoji: string
}

export interface PostPhoto {
  id: string
  postId: string
  url: string
  sequence: number
  createdAt: string
}