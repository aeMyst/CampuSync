import { useState } from "react"
import ClubPost, { type ClubPostComment } from "@/components/common/club/ClubPost"
import { CreateClubPost } from "@/components/exec/CreateClubPost"
import { useComments, useCreateComment, useDeleteComment } from "@/hooks/post/useComments"
import { useDeletePost } from "@/hooks/post/usePostMutations"
import { usePostPhotos } from "@/hooks/post/usePostPhotos"
import { useAddReaction, useReactions, useRemoveReaction } from "@/hooks/post/useReactions"
import { usePostTags } from "@/hooks/tags/useTags"
import ConfirmationModal from "@/components/ui/confirmation-modal"
import { PostStatus } from "@/types/post"
import type { Post } from "@/types/post"

interface PostFeedCardProps {
  post: Post
  isExecMember?: boolean
  clubName?: string
  clubImageUrl?: string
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

export default function PostFeedCard({ post, isExecMember, clubName, clubImageUrl }: PostFeedCardProps) {
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const { data: photos = [] } = usePostPhotos(post.id)
  const { data: reactionData = [] } = useReactions(post.id)
  const { data: commentData = [] } = useComments(post.id)
  const { data: postTagsData } = usePostTags(post.id)

  const addReactionMutation = useAddReaction()
  const removeReactionMutation = useRemoveReaction()
  const createCommentMutation = useCreateComment()
  const deleteCommentMutation = useDeleteComment()
  const deletePostMutation = useDeletePost()

  const isDraft = post.status === PostStatus.DRAFT

  const startDate = post.eventStartAt ? new Date(post.eventStartAt) : post.eventDate ? new Date(post.eventDate) : null
  const dateLabel = (startDate ?? new Date(post.createdAt)).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })
  const timeLabel = startDate ? formatEventTime((post.eventStartAt ?? post.eventDate)!) : ""
  const endDate = post.eventEndAt ? new Date(post.eventEndAt) : null
  const endDateLabel = endDate
    ? endDate.toDateString() !== startDate?.toDateString()
      ? `${endDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })} ${formatEventTime(post.eventEndAt!)}`
      : formatEventTime(post.eventEndAt!)
    : undefined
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
    <>
      <ClubPost
        post={{
          title: post.title,
          dateLabel,
          timeLabel,
          endDateLabel,
          locationLabel: post.location ?? undefined,
          imageUrl,
          imageAlt: `${post.title} event image`,
          description: post.content,
          reactions,
          comments,
          postAgeLabel: getPostAgeLabel(post.createdAt),
          selectedReactions,
          currentUserAvatarFallback: "ME",
          isDraft,
          tags: postTagsData?.tags,
        }}
        onReactionChange={isDraft ? undefined : handleReactionChange}
        onCommentSubmit={isDraft ? undefined : handleCommentSubmit}
        onCommentDelete={isDraft ? undefined : handleCommentDelete}
        onEditDraft={isExecMember && isDraft ? () => setIsEditOpen(true) : undefined}
        onDeleteDraft={isExecMember && isDraft ? () => setConfirmDelete(true) : undefined}
      />

      {isExecMember && isDraft ? (
        <>
          <CreateClubPost
            open={isEditOpen}
            onOpenChange={setIsEditOpen}
            clubId={post.ownerId}
            clubName={clubName ?? ""}
            clubImageUrl={clubImageUrl}
            initialPost={post}
            initialPhotoUrl={photos[0]?.url}
          />

          <ConfirmationModal
            open={confirmDelete}
            title="Delete draft event?"
            message="This draft will be permanently deleted and cannot be recovered."
            confirmLabel="Delete"
            cancelLabel="Cancel"
            variant="danger"
            onConfirm={() => {
              deletePostMutation.mutate({
                ownerType: post.ownerType,
                ownerId: post.ownerId,
                id: post.id,
              })
              setConfirmDelete(false)
            }}
            onCancel={() => setConfirmDelete(false)}
          />
        </>
      ) : null}
    </>
  )
}