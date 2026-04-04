export const PostStatus = {
  DRAFT: "DRAFT",
  SCHEDULED: "SCHEDULED",
  PUBLISHED: "PUBLISHED",
  EXPIRED: "EXPIRED",
} as const
export type PostStatus = (typeof PostStatus)[keyof typeof PostStatus]