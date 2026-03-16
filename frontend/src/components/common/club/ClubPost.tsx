import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"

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

function ClubPost({ post }: ClubPostProps) {
  const statusLabel = post.statusLabel ?? "Past Event"

  return (
    <Card className="w-full gap-4 border-university-accent/20 py-5">
      <CardHeader className="gap-3 pb-0">
        <Badge
          variant="outline"
          className="w-fit rounded-full border-university-accent/50 bg-university-accent/10 text-[11px] uppercase tracking-wide text-university-accent"
        >
          {statusLabel}
        </Badge>
        <div className="space-y-1">
          <CardTitle className="text-2xl font-bold">{post.title}</CardTitle>
        </div>
      </CardHeader>
    </Card>
  )
}

export default ClubPost