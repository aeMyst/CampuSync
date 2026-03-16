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

export type ClubPostData = {
  title: string
  dateLabel: string
  timeLabel: string
  imageUrl: string
  imageAlt: string
  description: string
  reactions: ClubPostReaction[]
  comments: ClubPostComment[]
  commentCount?: number
  postAgeLabel: string
  statusLabel?: string
  rsvpLabel?: string
  calendarLabel?: string
  currentUserAvatarUrl?: string
  currentUserAvatarFallback: string
}

type ClubPostProps = {
  post: ClubPostData
}


