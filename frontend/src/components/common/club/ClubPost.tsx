import { useEffect, useRef, useState } from "react"
import {
  CalendarDays,
  CalendarPlus,
  MapPin,
  MessageSquare,
  Pencil,
  Plus,
  Trash2,
  UserRoundCheck,
  UserRoundPlus,
} from "lucide-react"
import EmojiPicker, { type EmojiClickData, Theme } from "emoji-picker-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"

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
  parentCommentId?: string
}

export type ClubPostData = {
  title: string
  dateLabel: string
  timeLabel: string
  endDateLabel?: string
  locationLabel?: string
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
  isRsvped?: boolean
  isAddedToCalendar?: boolean
  selectedReactions?: string[]
  currentUserAvatarUrl?: string
  currentUserAvatarFallback: string
  isDraft?: boolean
  tags?: { name: string; slug: string }[]
}

type ClubPostProps = {
  post: ClubPostData
  onRsvpChange?: (isRsvped: boolean) => void
  onCalendarChange?: (isAddedToCalendar: boolean) => void
  onReactionChange?: (emoji: string, isSelected: boolean) => void
  onCommentSubmit?: (comment: ClubPostComment) => void
  onCommentDelete?: (commentId: string) => void
  onEditDraft?: () => void
  onDeleteDraft?: () => void
}


const parseTimeLabel = (timeLabel: string) => {
  const match = timeLabel.trim().toUpperCase().match(/^(\d{1,2})(?::(\d{2}))?(AM|PM)$/)
  if (!match) return null

  const [, hoursRaw, minutesRaw, period] = match
  const hours = Number.parseInt(hoursRaw, 10)
  const minutes = Number.parseInt(minutesRaw ?? "0", 10)
  if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) return null

  const normalizedHours = period === "PM" && hours !== 12
    ? hours + 12
    : period === "AM" && hours === 12
      ? 0
      : hours

  return { hours: normalizedHours, minutes }
}

const applyTimeToDate = (date: Date, timeLabel: string) => {
  const parsedTime = parseTimeLabel(timeLabel)
  if (!parsedTime) return null

  const result = new Date(date)
  result.setHours(parsedTime.hours, parsedTime.minutes, 0, 0)
  return result
}

const getEventStatusLabel = (dateLabel: string, timeLabel: string) => {
  const baseDate = new Date(dateLabel)
  if (Number.isNaN(baseDate.getTime())) return "Upcoming Event"

  const [startLabel, endLabel] = timeLabel.split("-").map((part) => part.trim())
  const startDate = applyTimeToDate(baseDate, startLabel)
  if (!startDate) return "Upcoming Event"

  const endDate = endLabel ? applyTimeToDate(baseDate, endLabel) : null
  const now = new Date()

  if (endDate && now > endDate) return "Past Event"
  if (now >= startDate) return "Ongoing Event"
  return "Upcoming Event"
}

function ClubPost({
  post,
  onRsvpChange,
  onCalendarChange,
  onReactionChange,
  onCommentSubmit,
  onCommentDelete,
  onEditDraft,
  onDeleteDraft,
}: ClubPostProps) {
  const replyInputRef = useRef<HTMLInputElement>(null)
  const pickerContainerRef = useRef<HTMLDivElement>(null)
  const [comments, setComments] = useState(post.comments)
  const [commentInput, setCommentInput] = useState("")
  const [replyInput, setReplyInput] = useState("")
  const [replyingTo, setReplyingTo] = useState<{
    id: string
    authorName: string
  } | null>(null)
  const [isRsvped, setIsRsvped] = useState(post.isRsvped ?? false)
  const [isAddedToCalendar, setIsAddedToCalendar] = useState(
    post.isAddedToCalendar ?? false
  )
  const [reactions, setReactions] = useState<ClubPostReaction[]>(post.reactions)
  const [selectedReactions, setSelectedReactions] = useState<string[]>(
    post.selectedReactions ?? []
  )
  const [isPickerOpen, setIsPickerOpen] = useState(false)
  const [showAllComments, setShowAllComments] = useState(false)
  const [collapsedReplyThreads, setCollapsedReplyThreads] = useState<string[]>([])

  const commentCount = comments.length
  const isDraft = post.isDraft ?? false
  const statusLabel = isDraft ? "Draft" : getEventStatusLabel(post.dateLabel, post.timeLabel)
  const statusBadgeClassMap: Record<string, string> = {
    "Upcoming Event": "border-university-accent bg-university-accent text-white",
    "Ongoing Event": "border-[var(--color-mint)] bg-[var(--color-mint)] text-white",
    "Past Event": "border-muted-foreground/30 bg-muted text-muted-foreground",
    "Draft": "border-muted-foreground/40 bg-muted text-muted-foreground",
  }
  const statusBadgeClass =
    statusBadgeClassMap[statusLabel] ?? statusBadgeClassMap["Upcoming Event"]
  const rsvpLabel = post.rsvpLabel ?? "RSVP"
  const calendarLabel = post.calendarLabel ?? "Added to Calendar"
  const locationLabel = post.locationLabel ?? "Location TBA"
  const displayedRsvpLabel = isRsvped ? "RSVP’d" : rsvpLabel
  const displayedCalendarLabel = isAddedToCalendar
    ? calendarLabel
    : "Add to Calendar"
  const isCommentEmpty = commentInput.trim().length === 0
  const isReplyEmpty = replyInput.trim().length === 0
  const topLevelComments = comments.filter((comment) => !comment.parentCommentId)
  const visibleTopLevelComments = showAllComments
    ? topLevelComments
    : topLevelComments.slice(0, 2)
  const getReplyCountLabel = (count: number) =>
    `${count} ${count === 1 ? "reply" : "replies"}`
  const getRepliesForComment = (commentId: string) =>
    comments.filter((reply) => reply.parentCommentId === commentId)
  const isThreadCollapsed = (commentId: string) =>
    collapsedReplyThreads.includes(commentId)

  const toggleReplyThread = (commentId: string) => {
    setCollapsedReplyThreads((currentThreads) =>
      currentThreads.includes(commentId)
        ? currentThreads.filter((id) => id !== commentId)
        : [...currentThreads, commentId]
    )
  }

  const handleSubmitComment = () => {
    const trimmedComment = commentInput.trim()
    if (!trimmedComment) return

    const newComment: ClubPostComment = {
      id: `comment-${Date.now()}`,
      authorName: "You",
      authorAvatarUrl: post.currentUserAvatarUrl,
      authorFallback: post.currentUserAvatarFallback,
      content: trimmedComment,
    }

    setComments((previousComments) => [...previousComments, newComment])
    setShowAllComments(true)
    setCommentInput("")
    onCommentSubmit?.(newComment)
  }

  const handleSubmitReply = () => {
    if (!replyingTo) return

    const trimmedReply = replyInput.trim()
    if (!trimmedReply) return

    const replyComment: ClubPostComment = {
      id: `comment-${Date.now()}`,
      authorName: "You",
      authorAvatarUrl: post.currentUserAvatarUrl,
      authorFallback: post.currentUserAvatarFallback,
      content: `@${replyingTo.authorName} ${trimmedReply}`,
      parentCommentId: replyingTo.id,
    }

    setComments((previousComments) => [...previousComments, replyComment])
    setShowAllComments(true)
    setReplyInput("")
    setReplyingTo(null)
    onCommentSubmit?.(replyComment)
  }

  const handleReactionToggle = (emoji: string) => {
    setSelectedReactions((currentReactions) => {
      const isSelected = currentReactions.includes(emoji)
      const nextReactions = isSelected
        ? currentReactions.filter((reaction) => reaction !== emoji)
        : [...currentReactions, emoji]

      onReactionChange?.(emoji, !isSelected)
      return nextReactions
    })
  }

  const handleDeleteComment = (commentId: string) => {
    setComments((previousComments) => {
      const idsToDelete = new Set([commentId])
      let foundNewChild = true

      while (foundNewChild) {
        foundNewChild = false
        previousComments.forEach((comment) => {
          if (
            comment.parentCommentId &&
            idsToDelete.has(comment.parentCommentId) &&
            !idsToDelete.has(comment.id)
          ) {
            idsToDelete.add(comment.id)
            foundNewChild = true
          }
        })
      }

      return previousComments.filter((comment) => !idsToDelete.has(comment.id))
    })
    onCommentDelete?.(commentId)
  }

  const handleReplyToComment = (comment: ClubPostComment) => {
    setReplyingTo({
      id: comment.id,
      authorName: comment.authorName,
    })
    setReplyInput("")
  }

  const isOwnComment = (comment: ClubPostComment) =>
    comment.authorName === "You" ||
    comment.authorFallback === post.currentUserAvatarFallback

  const isReplyTarget = (comment: ClubPostComment) => replyingTo?.id === comment.id

  const handleRsvpToggle = () => {
    setIsRsvped((currentValue) => {
      const nextValue = !currentValue
      onRsvpChange?.(nextValue)
      return nextValue
    })
  }

  const handleCalendarToggle = () => {
    setIsAddedToCalendar((currentValue) => {
      const nextValue = !currentValue
      onCalendarChange?.(nextValue)
      return nextValue
    })
  }

  useEffect(() => {
    if (!replyingTo) return
    replyInputRef.current?.focus()
  }, [replyingTo])

  useEffect(() => {
    if (!isPickerOpen) return
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerContainerRef.current && !pickerContainerRef.current.contains(event.target as Node)) {
        setIsPickerOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isPickerOpen])

  const handleEmojiPick = (emojiData: EmojiClickData) => {
    setIsPickerOpen(false)
    const emoji = emojiData.emoji
    const exists = reactions.some((r) => r.emoji === emoji)
    if (exists) {
      handleReactionToggle(emoji)
    } else {
      setReactions((prev) => [...prev, { emoji, count: 0 }])
      setSelectedReactions((prev) => [...prev, emoji])
      onReactionChange?.(emoji, true)
    }
  }

  const renderCommentNode = (comment: ClubPostComment, depth = 0) => {
    const childReplies = getRepliesForComment(comment.id)

    return (
      <div key={comment.id} className="flex items-start gap-3">
        <Avatar
          className={
            depth === 0
              ? "size-9 border border-university-accent/30"
              : "size-8 border border-university-accent/20"
          }
        >
          <AvatarImage src={comment.authorAvatarUrl} alt={comment.authorName} />
          <AvatarFallback className="bg-university-accent/10 text-xs font-semibold text-university-accent">
            {comment.authorFallback}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 space-y-2 text-sm">
          <div className="space-y-0.5">
            <p className="font-semibold text-foreground">{comment.authorName}</p>
            <p className="text-foreground/80">{comment.content}</p>
            {childReplies.length > 0 ? (
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <p>{getReplyCountLabel(childReplies.length)}</p>
                <button
                  type="button"
                  onClick={() => toggleReplyThread(comment.id)}
                  className="font-medium transition-colors hover:text-university-accent"
                >
                  {isThreadCollapsed(comment.id) ? "Show replies" : "Hide replies"}
                </button>
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => !isDraft && handleReplyToComment(comment)}
              disabled={isDraft}
              className={`pt-1 text-xs font-medium transition-colors ${
                isDraft
                  ? "cursor-not-allowed text-muted-foreground/40"
                  : "text-muted-foreground hover:text-university-accent"
              }`}
            >
              Reply
            </button>
            {isOwnComment(comment) ? (
              <button
                type="button"
                onClick={() => !isDraft && handleDeleteComment(comment.id)}
                disabled={isDraft}
                className={`ml-3 pt-1 text-xs font-medium transition-colors ${
                  isDraft
                    ? "cursor-not-allowed text-muted-foreground/40"
                    : "text-muted-foreground hover:text-university-accent"
                }`}
              >
                Delete
              </button>
            ) : null}
          </div>

          {isReplyTarget(comment) ? (
            <div className="w-full space-y-2 rounded-md border border-university-accent/20 bg-university-accent/5 p-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  Replying to <span className="font-semibold text-university-accent">@{replyingTo?.authorName ?? ""}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setReplyingTo(null)
                    setReplyInput("")
                  }}
                  className="font-medium transition-colors hover:text-university-accent"
                >
                  Cancel
                </button>
              </div>
              <div className="flex w-full items-center gap-3">
                <Input
                  ref={replyInputRef}
                  value={replyInput}
                  onChange={(event) => setReplyInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      setReplyingTo(null)
                      setReplyInput("")
                      return
                    }

                    if (event.key === "Enter") {
                      event.preventDefault()
                      handleSubmitReply()
                    }
                  }}
                  placeholder={`Reply to @${replyingTo?.authorName ?? ""}...`}
                  aria-label={`Reply to ${replyingTo?.authorName ?? ""}`}
                  className="focus-visible:border-university-accent focus-visible:ring-university-accent/20"
                />
                <Button
                  type="button"
                  size="sm"
                  disabled={isReplyEmpty}
                  onClick={handleSubmitReply}
                  className="bg-university-accent text-white hover:bg-university-accent/90"
                >
                  Reply
                </Button>
              </div>
            </div>
          ) : null}

          {childReplies.length > 0 && !isThreadCollapsed(comment.id) ? (
            <div className="space-y-2 pl-2">{childReplies.map((reply) => renderCommentNode(reply, depth + 1))}</div>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <Card className="w-full gap-4 border-university-accent/20 py-5">
      <CardHeader className="gap-3 pb-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={`w-fit rounded-full text-[11px] uppercase tracking-wide ${statusBadgeClass}`}
            >
              {statusLabel}
            </Badge>
            {post.tags?.map((tag) => (
              <Badge
                key={tag.slug}
                variant="outline"
                className="rounded-full border-university-accent/40 bg-university-accent/10 text-[11px] tracking-wide font-medium text-university-accent"
              >
                {tag.name}
              </Badge>
            ))}
          </div>
          {isDraft && (onEditDraft || onDeleteDraft) ? (
            <div className="flex items-center gap-1.5">
              {onEditDraft ? (
                <button
                  type="button"
                  onClick={onEditDraft}
                  aria-label="Edit draft"
                  className="flex items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Pencil className="size-4" />
                </button>
              ) : null}
              {onDeleteDraft ? (
                <button
                  type="button"
                  onClick={onDeleteDraft}
                  aria-label="Delete draft"
                  className="flex items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
        <div className="space-y-1">
          <CardTitle className="text-2xl font-bold">{post.title}</CardTitle>
          <CardDescription className="flex flex-wrap items-center gap-4 text-sm">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-4" />
              {post.dateLabel}
              {post.timeLabel ? ` · ${post.timeLabel}` : null}
              {post.timeLabel && post.endDateLabel ? ` – ${post.endDateLabel}` : null}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" />
              {locationLabel}
            </span>
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <img
          src={post.imageUrl}
          alt={post.imageAlt}
          className="h-72 w-full rounded-lg object-cover"
        />
        <p className="text-sm leading-6 text-foreground/90">{post.description}</p>

        <div className={`flex flex-wrap items-end gap-3${isDraft ? " pointer-events-none opacity-50" : ""}`}>
          <div className="flex flex-wrap gap-2">
            {reactions.map((reaction) => (
              <Button
                key={reaction.emoji}
                type="button"
                size="sm"
                variant="outline"
                disabled={isDraft}
                aria-pressed={selectedReactions.includes(reaction.emoji)}
                onClick={() => handleReactionToggle(reaction.emoji)}
                className={
                  selectedReactions.includes(reaction.emoji)
                    ? "rounded-full border-university-accent bg-university-accent px-3.5 py-2 text-sm text-white hover:bg-university-accent/90 hover:text-white"
                    : "rounded-full border-university-accent/40 bg-university-accent/10 px-3.5 py-2 text-sm text-university-accent hover:bg-university-accent/20 hover:text-university-accent"
                }
              >
                <span>{reaction.emoji}</span>
                <span>
                  {reaction.count +
                    (selectedReactions.includes(reaction.emoji) ? 1 : 0)}
                </span>
              </Button>
            ))}
            <div ref={pickerContainerRef} className="relative">
              <button
                type="button"
                disabled={isDraft}
                onClick={() => !isDraft && setIsPickerOpen((v) => !v)}
                aria-label="Add reaction"
                className="flex items-center justify-center rounded-full border border-university-accent/40 bg-university-accent/10 px-2.5 py-1.5 text-university-accent transition-colors hover:bg-university-accent/20"
              >
                <Plus className="size-4" />
              </button>
              {isPickerOpen && (
                <div className="absolute bottom-full left-0 z-50 mb-2">
                  <EmojiPicker
                    reactionsDefaultOpen
                    allowExpandReactions
                    theme={Theme.AUTO}
                    onReactionClick={handleEmojiPick}
                    onEmojiClick={handleEmojiPick}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Button
              type="button"
              disabled={isDraft}
              aria-pressed={isRsvped}
              onClick={handleRsvpToggle}
              className={
                isRsvped
                  ? "bg-university-accent text-white hover:bg-university-accent/90"
                  : "border border-university-accent/40 bg-university-accent/10 text-university-accent hover:bg-university-accent/20"
              }
            >
              {isRsvped ? (
                <UserRoundCheck className="size-4" />
              ) : (
                <UserRoundPlus className="size-4" />
              )}
              {displayedRsvpLabel}
            </Button>
            <Button
              type="button"
              disabled={isDraft}
              aria-pressed={isAddedToCalendar}
              onClick={handleCalendarToggle}
              className={
                isAddedToCalendar
                  ? "bg-university-accent text-white hover:bg-university-accent/90"
                  : "border border-university-accent/40 bg-university-accent/10 text-university-accent hover:bg-university-accent/20"
              }
            >
              {isAddedToCalendar ? (
                <CalendarPlus className="size-4" />
              ) : (
                <CalendarDays className="size-4" />
              )}
              {displayedCalendarLabel}
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground/80">
            <MessageSquare className="size-4" />
            {commentCount} comments
          </span>
          <span>{post.postAgeLabel}</span>
        </div>

        <Separator />

        <div className="space-y-4">
          {comments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No comments yet.</p>
          ) : (
            visibleTopLevelComments.map((comment) => renderCommentNode(comment))
          )}

          {topLevelComments.length > 2 ? (
            <button
              type="button"
              onClick={() => setShowAllComments((currentValue) => !currentValue)}
              className="text-sm font-medium text-university-accent transition-colors hover:text-university-accent/80"
            >
              {showAllComments
                ? "Show less"
                : `View all ${topLevelComments.length} comments`}
            </button>
          ) : null}

          {!isDraft ? (
            <div className="flex items-center gap-3 pt-1">
              <Avatar className="size-10 border border-university-accent/30">
                <AvatarImage
                  src={post.currentUserAvatarUrl}
                  alt="Current user profile picture"
                />
                <AvatarFallback className="bg-university-accent/10 text-xs font-semibold text-university-accent">
                  {post.currentUserAvatarFallback}
                </AvatarFallback>
              </Avatar>
              <Input
                value={commentInput}
                onChange={(event) => setCommentInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault()
                    handleSubmitComment()
                  }
                }}
                placeholder="Add a comment..."
                aria-label="Add a comment"
                className="focus-visible:border-university-accent focus-visible:ring-university-accent/20"
              />
              <Button
                type="button"
                size="sm"
                disabled={isCommentEmpty}
                onClick={handleSubmitComment}
                className="bg-university-accent text-white hover:bg-university-accent/90"
              >
                Post
              </Button>
            </div>
          ) : (
            <p className="text-sm italic text-muted-foreground">Comments are disabled for draft events.</p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default ClubPost