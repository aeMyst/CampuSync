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