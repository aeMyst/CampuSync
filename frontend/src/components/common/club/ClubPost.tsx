export type ClubPostReaction = {
  emoji: string
  count: number
}

export type ClubPostComment = {
  id: string
  authorName: string
  authorAvatarUrl?: string
  authorFallback: string
  content: string
}