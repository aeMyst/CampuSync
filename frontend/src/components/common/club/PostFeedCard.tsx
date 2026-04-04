import ClubPost, { type ClubPostComment } from "@/components/common/club/ClubPost"
import { useComments, useCreateComment, useDeleteComment } from "@/hooks/post/useComments"
import { usePostPhotos } from "@/hooks/post/usePostPhotos"
import { useAddReaction, useReactions, useRemoveReaction } from "@/hooks/post/useReactions"
import type { Post } from "@/types/post"

interface PostFeedCardProps {
  post: Post
}

function formatEventTime(dateStr: string): string {
  const date = new Date(dateStr)
  const hours = date.getHours()
  const minutes = date.getMinutes()
  const period = hours >= 12 ? "PM" : "AM"
  const displayHours = hours % 12 || 12
  const displayMinutes = minutes.toString().padStart(2, "0")
  return `${displayHours}:${displayMinutes}${period}`
}

function getPostAgeLabel(createdAt: string): string {
  const diffMs = Date.now() - new Date(createdAt).getTime()
  const diffMins = Math.floor(diffMs / 60000)
  if (diffMins < 1) return "Just now"
  if (diffMins < 60) return `${diffMins} minute${diffMins === 1 ? "" : "s"} ago`
  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`
  const diffDays = Math.floor(diffHours / 24)
  if (diffDays < 30) return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`
  const diffMonths = Math.floor(diffDays / 30)
  return `${diffMonths} month${diffMonths === 1 ? "" : "s"} ago`
}

export default function PostFeedCard({ post }: PostFeedCardProps) {
  const { data: photos = [] } = usePostPhotos(post.id)
  const { data: reactionData = [] } = useReactions(post.id)
  const { data: commentData = [] } = useComments(post.id)

  const addReactionMutation = useAddReaction()
  const removeReactionMutation = useRemoveReaction()
  const createCommentMutation = useCreateComment()
  const deleteCommentMutation = useDeleteComment()

  const eventDate = post.eventDate ? new Date(post.eventDate) : null
  const dateLabel = (eventDate ?? new Date(post.createdAt)).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })
  const timeLabel = eventDate ? formatEventTime(post.eventDate!) : ""
  const imageUrl = photos[0]?.url ?? "https://placehold.co/1200x520/C8C9E8/1D1E2C?text=Event+Image"

  const reactions = reactionData.map((r) => ({ emoji: r.emoji, count: r.count }))
  const selectedReactions = reactionData.filter((r) => r.didReact).map((r) => r.emoji)

  const comments: ClubPostComment[] = commentData.map((c) => ({
    id: c.id,
    authorName: c.authorName,
    authorAvatarUrl: c.authorAvatarUrl ?? undefined,
    authorFallback: c.authorName
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2),
    content: c.content,
    parentCommentId: c.parentCommentId ?? undefined,
  }))

  const handleReactionChange = (emoji: string, isSelected: boolean) => {
    if (isSelected) {
      addReactionMutation.mutate({ postId: post.id, body: { emoji } })
    } else {
      removeReactionMutation.mutate({ postId: post.id, emoji })
    }
  }

  const handleCommentSubmit = (comment: ClubPostComment) => {
    createCommentMutation.mutate({
      postId: post.id,
      body: {
        content: comment.content,
        parentCommentId: comment.parentCommentId ?? null,
      },
    })
  }

  const handleCommentDelete = (commentId: string) => {
    deleteCommentMutation.mutate({ postId: post.id, commentId })
  }

  return (
    <ClubPost
      post={{
        title: post.title,
        dateLabel,
        timeLabel,
        imageUrl,
        imageAlt: `${post.title} event image`,
        description: post.content,
        reactions,
        comments,
        postAgeLabel: getPostAgeLabel(post.createdAt),
        selectedReactions,
        currentUserAvatarFallback: "ME",
      }}
      onReactionChange={handleReactionChange}
      onCommentSubmit={handleCommentSubmit}
      onCommentDelete={handleCommentDelete}
    />
  )
}