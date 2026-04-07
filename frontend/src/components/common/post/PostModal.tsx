import { useEffect, useRef, useState } from "react";
import { X, MapPin, Calendar, ExternalLink, Send, ChevronLeft, ChevronRight, CalendarPlus, CalendarDays, Plus, MessageSquare, CornerDownRight } from "lucide-react";
import EmojiPicker, { type EmojiClickData, Theme } from "emoji-picker-react";
import { usePost } from "@/hooks/post/usePosts";
import { useComments, useCreateComment, useDeleteComment } from "@/hooks/post/useComments";
import { useReactions, useAddReaction, useRemoveReaction } from "@/hooks/post/useReactions";
import { useQuery } from "@tanstack/react-query";
import { getPostPhotos } from "@/api/post/photoApi";
import { useCreateEvent } from "@/hooks/calendar/useCalendarMutations";
import { useCalendarEvents } from "@/hooks/calendar/useCalendarEvents";
import { useAuth } from "@/context/AuthContext";
import { useUserMemberships } from "@/hooks/user/useUserMemberships";
import { ClubMembershipRole } from "@/types/club";
import type { CreateEventRequest } from "@/types/calendar";
import type { Comment } from "@/types/post";
import RsvpSection from "@/components/common/post/RsvpSection";
import RsvpAttendeesModal from "@/components/common/post/RsvpAttendeesModal";

interface PostModalProps {
  postId: string | null;
  ownerName?: string;
  onClose: () => void;
  isCalendarContext?: boolean;
}

export default function PostModal({ postId, ownerName, onClose, isCalendarContext = false }: PostModalProps) {
  const [commentText, setCommentText] = useState("");
  const [replyingTo, setReplyingTo] = useState<Comment | null>(null);
  const [replyText, setReplyText] = useState("");
  const [photoIndex, setPhotoIndex] = useState(0);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [showAttendeesModal, setShowAttendeesModal] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);
  const replyInputRef = useRef<HTMLInputElement>(null);

  const { user } = useAuth();
  const { data: post, isLoading: postLoading, isError: postError } = usePost(postId);
  const { data: comments = [] } = useComments(postId ?? "");
  const { data: reactions = [] } = useReactions(postId ?? "");
  const { data: photos = [] } = useQuery({
    queryKey: ["photos", postId],
    queryFn: () => getPostPhotos(postId!),
    enabled: !!postId,
  });
  const { data: personalEvents = [] } = useCalendarEvents();
  const { data: memberships } = useUserMemberships();

  const createComment = useCreateComment();
  const deleteComment = useDeleteComment();
  const addReaction = useAddReaction();
  const removeReaction = useRemoveReaction();
  const createEvent = useCreateEvent();

  const isAlreadyInCalendar = !!post?.eventStartAt && personalEvents.some((e) => e.title === post.title && Math.abs(e.start.getTime() - new Date(post.eventStartAt!).getTime()) < 60_000);

  // Close emoji picker on outside click
  useEffect(() => {
    if (!isPickerOpen) return;
    const handler = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setIsPickerOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isPickerOpen]);

  // Focus reply input when replying
  useEffect(() => {
    if (replyingTo) {
      replyInputRef.current?.focus();
    }
  }, [replyingTo]);

  if (!postId) return null;

  const handleSubmitComment = () => {
    if (!commentText.trim() || !postId) return;
    createComment.mutate({ postId, body: { content: commentText.trim() } }, { onSuccess: () => setCommentText("") });
  };

  const handleSubmitReply = () => {
    if (!replyText.trim() || !postId || !replyingTo) return;
    createComment.mutate(
      {
        postId,
        body: {
          content: replyText.trim(),
          parentCommentId: replyingTo.id,
        },
      },
      {
        onSuccess: () => {
          setReplyText("");
          setReplyingTo(null);
        },
      },
    );
  };

  const handleReaction = (emoji: string) => {
    if (!postId) return;
    const existing = reactions.find((r) => r.emoji === emoji);
    if (existing?.didReact) {
      removeReaction.mutate({ postId, emoji });
    } else {
      addReaction.mutate({ postId, body: { emoji } });
    }
  };

  const handleEmojiPick = (emojiData: EmojiClickData) => {
    setIsPickerOpen(false);
    handleReaction(emojiData.emoji);
  };

  const handleDeleteComment = (commentId: string) => {
    if (!postId) return;
    deleteComment.mutate({ postId, commentId });
  };

  const handleAddToCalendar = () => {
    if (!post?.eventStartAt) return;
    const request: CreateEventRequest = {
      title: post.title,
      description: post.content,
      location: post.location ?? undefined,
      startAt: new Date(post.eventStartAt).toISOString(),
      endAt: post.eventEndAt ? new Date(post.eventEndAt).toISOString() : new Date(new Date(post.eventStartAt).getTime() + 3600_000).toISOString(),
      isRecurring: false,
    };
    createEvent.mutate(request);
  };

  const isOwnComment = (comment: Comment) => comment.authorId === user?.userId;
  const isExec = memberships?.clubMemberships.some(
    (membership) =>
      membership.clubId === post?.ownerId &&
      (membership.role === ClubMembershipRole.CLUB_EXEC ||
        membership.role === ClubMembershipRole.CLUB_PRESIDENT),
  ) ?? false;

  const topLevelComments = comments.filter((c) => !c.parentCommentId);
  const getReplies = (id: string) => comments.filter((c) => c.parentCommentId === id);

  const renderAvatar = (avatarUrl: string | null, name: string, size: "sm" | "xs") => {
    const sizeClass = size === "sm" ? "w-7 h-7" : "w-6 h-6";
    return (
      <div className={`${sizeClass} rounded-full bg-university-accent/20 flex items-center justify-center flex-shrink-0 overflow-hidden`}>
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={name}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-xs font-bold text-university-accent">{name?.charAt(0).toUpperCase()}</span>
        )}
      </div>
    );
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/70 flex items-center justify-center z-[60] p-4"
        onClick={onClose}
      >
        <div
          className="bg-white rounded-2xl w-full max-w-6xl shadow-2xl flex flex-col md:flex-row overflow-hidden"
          style={{ height: "92vh" }}
          onClick={(e) => e.stopPropagation()}
        >
        {/* Photos */}
        <div className="w-full md:w-3/5 h-80 md:h-full bg-black flex items-center justify-center relative flex-shrink-0">
          {photos.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 text-white/40 w-full h-full">
              <p className="text-sm">No photo</p>
            </div>
          ) : (
            <>
              <img
                src={photos[photoIndex]?.url}
                alt={`Photo ${photoIndex + 1}`}
                className="w-full h-full object-contain"
              />
              {photos.length > 1 && (
                <>
                  <button
                    onClick={() => setPhotoIndex((i) => Math.max(0, i - 1))}
                    disabled={photoIndex === 0}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={() => setPhotoIndex((i) => Math.min(photos.length - 1, i + 1))}
                    disabled={photoIndex === photos.length - 1}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronRight size={18} />
                  </button>
                  <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
                    {photos.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setPhotoIndex(i)}
                        className={`w-1.5 h-1.5 rounded-full transition-colors cursor-pointer ${i === photoIndex ? "bg-white" : "bg-white/40"}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>

        {/* Right — Info + comments */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          {/* Header */}
          <div className="px-5 py-4 border-b border-gray-100 flex-shrink-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                {ownerName && <p className="text-xs font-semibold text-university-accent uppercase tracking-wide mb-0.5">{ownerName}</p>}
                {postLoading ? <div className="h-5 w-40 bg-gray-200 rounded animate-pulse" /> : <h2 className="text-base font-bold text-gray-900 leading-tight">{post?.title ?? "Post"}</h2>}
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer flex-shrink-0"
              >
                <X
                  size={18}
                  className="text-gray-500"
                />
              </button>
            </div>
          </div>

          {/* Scrollable body */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 min-h-0">
            {postLoading && (
              <div className="space-y-3 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-full" />
                <div className="h-4 bg-gray-200 rounded w-5/6" />
                <div className="h-4 bg-gray-200 rounded w-4/6" />
              </div>
            )}

            {postError && <p className="text-sm text-red-400">Failed to load post. Please try again.</p>}

            {post && (
              <>
                {/* Event date/time */}
                {post.eventStartAt && (
                  <div className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
                    <Calendar
                      size={13}
                      className="text-university-accent flex-shrink-0"
                    />
                    <span>
                      {new Date(post.eventStartAt).toLocaleDateString(undefined, {
                        weekday: "short",
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                      {" · "}
                      {new Date(post.eventStartAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {post.eventEndAt && (
                        <>
                          {" – "}
                          {new Date(post.eventEndAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </>
                      )}
                    </span>
                  </div>
                )}

                {/* Location */}
                {post.location && (
                  <div className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
                    <MapPin
                      size={13}
                      className="text-university-accent flex-shrink-0"
                    />
                    <span>{post.location}</span>
                  </div>
                )}

                {/* Content */}
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{post.content}</p>

                {/* Links */}
                {post.links && post.links.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Links</p>
                    {post.links.map((link, i) => (
                      <a
                        key={i}
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-xs text-university-accent hover:underline truncate"
                      >
                        <ExternalLink
                          size={11}
                          className="flex-shrink-0"
                        />
                        {link}
                      </a>
                    ))}
                  </div>
                )}

                {/* Reactions row  */}
                <div className="flex flex-wrap items-center gap-2">
                  {reactions
                    .filter((r) => r.count > 0)
                    .map((r) => (
                      <button
                        key={r.emoji}
                        onClick={() => handleReaction(r.emoji)}
                        className={`flex items-center gap-2 px-3 py-1 rounded-full border-2 transition-all cursor-pointer ${r.didReact ? "bg-university-accent/10 border-university-accent font-semibold scale-105" : "bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300"}`}
                      >
                        <span
                          className="flex items-center justify-center"
                          style={{ fontSize: "15px", width: "10px", height: "10px", lineHeight: 1 }}
                        >
                          {r.emoji}
                        </span>
                        <span className="text-sm font-semibold text-gray-700">{r.count}</span>
                      </button>
                    ))}

                  <div
                    ref={pickerRef}
                    className="relative"
                  >
                    <button
                      onClick={() => setIsPickerOpen((v) => !v)}
                      className="flex items-center justify-center w-7 h-7 rounded-full border-2 border-dashed border-gray-300 text-gray-400 hover:border-university-accent hover:text-university-accent transition-all cursor-pointer"
                      aria-label="Add reaction"
                    >
                      <Plus size={16} />
                    </button>
                    {isPickerOpen && (
                      <div
                        className="fixed z-[100]"
                        style={{ bottom: "120px", left: "50%" }}
                      >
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

                {post.eventStartAt && (
                  <RsvpSection
                    postId={post.id}
                    ownerId={post.ownerId}
                    maxAttendees={post.maxAttendees}
                    isExec={isExec}
                    onSeeAttendees={() => setShowAttendeesModal(true)}
                  />
                )}

                {/*  Add to Calendar row  */}
                {post.eventStartAt && !isCalendarContext && (
                  <div className="flex flex-wrap items-center gap-2">
                    {isAlreadyInCalendar ? (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-400 border border-gray-200">
                        <CalendarPlus size={13} />
                        In Calendar
                      </div>
                    ) : (
                      <button
                        onClick={handleAddToCalendar}
                        disabled={createEvent.isPending}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border bg-university-accent/10 text-university-accent border-university-accent/40 hover:bg-university-accent/20 cursor-pointer disabled:opacity-60 transition-all"
                      >
                        <CalendarDays size={13} />
                        Add to Calendar
                      </button>
                    )}
                  </div>
                )}

                {/* Comments */}
                <div className="border-t border-gray-100 pt-3 space-y-3">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide flex items-center gap-1.5">
                    <MessageSquare size={12} />
                    {comments.length} Comment{comments.length !== 1 ? "s" : ""}
                  </p>

                  {topLevelComments.length === 0 ? (
                    <p className="text-xs text-gray-400">No comments yet. Be the first!</p>
                  ) : (
                    <div className="space-y-4">
                      {topLevelComments.map((comment) => {
                        const replies = getReplies(comment.id);
                        const isReplying = replyingTo?.id === comment.id;

                        return (
                          <div
                            key={comment.id}
                            className="space-y-2"
                          >
                            {/* Top-level comment */}
                            <div className="flex gap-2 group">
                              {renderAvatar(comment.authorAvatarUrl, comment.authorName, "sm")}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-baseline gap-2">
                                  <span className="text-xs font-semibold text-gray-800">{comment.authorName}</span>
                                  <span className="text-xs text-gray-400">{new Date(comment.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                                </div>
                                <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{comment.content}</p>
                                <button
                                  onClick={() => {
                                    if (isReplying) {
                                      setReplyingTo(null);
                                      setReplyText("");
                                    } else {
                                      setReplyingTo(comment);
                                    }
                                  }}
                                  className="mt-1 text-xs text-gray-400 hover:text-university-accent transition-colors cursor-pointer"
                                >
                                  {isReplying ? "Cancel" : "Reply"}
                                </button>
                              </div>
                              {isOwnComment(comment) && (
                                <button
                                  onClick={() => handleDeleteComment(comment.id)}
                                  className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-all text-xs cursor-pointer flex-shrink-0 self-start mt-1"
                                >
                                  ✕
                                </button>
                              )}
                            </div>

                            {/* Reply input */}
                            {isReplying && (
                              <div className="pl-9 flex items-center gap-2">
                                <div className="text-gray-300 flex-shrink-0">
                                  <CornerDownRight size={13} />
                                </div>
                                <input
                                  ref={replyInputRef}
                                  type="text"
                                  value={replyText}
                                  onChange={(e) => setReplyText(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") handleSubmitReply();
                                    if (e.key === "Escape") {
                                      setReplyingTo(null);
                                      setReplyText("");
                                    }
                                  }}
                                  placeholder={`Reply to ${comment.authorName}…`}
                                  className="flex-1 text-xs border border-gray-200 rounded-full px-3 py-1.5 focus:outline-none focus:border-university-accent"
                                />
                                <button
                                  onClick={handleSubmitReply}
                                  disabled={!replyText.trim() || createComment.isPending}
                                  className="w-7 h-7 rounded-full bg-university-accent text-white flex items-center justify-center cursor-pointer disabled:opacity-40 flex-shrink-0 hover:bg-university-accent/90"
                                >
                                  <Send size={12} />
                                </button>
                              </div>
                            )}

                            {/* Replies */}
                            {replies.length > 0 && (
                              <div className="pl-9 space-y-2">
                                {replies.map((reply) => (
                                  <div
                                    key={reply.id}
                                    className="flex gap-2 group"
                                  >
                                    {renderAvatar(reply.authorAvatarUrl, reply.authorName, "xs")}
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-baseline gap-2">
                                        <span className="text-xs font-semibold text-gray-800">{reply.authorName}</span>
                                        <span className="text-xs text-gray-400">{new Date(reply.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                                      </div>
                                      <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{reply.content}</p>
                                    </div>
                                    {isOwnComment(reply) && (
                                      <button
                                        onClick={() => handleDeleteComment(reply.id)}
                                        className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 transition-all text-xs cursor-pointer flex-shrink-0 self-start mt-1"
                                      >
                                        ✕
                                      </button>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <p className="text-xs text-gray-300 pb-1">
                  {new Date(post.createdAt).toLocaleDateString(undefined, {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </>
            )}
          </div>

          {/* Comment input pinned to bottom  */}
          <div className="px-5 py-3 border-t border-gray-100 flex-shrink-0">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmitComment()}
                placeholder="Add a comment…"
                className="flex-1 text-sm border border-gray-200 rounded-full px-4 py-2 focus:outline-none focus:border-university-accent"
              />
              <button
                onClick={handleSubmitComment}
                disabled={!commentText.trim() || createComment.isPending}
                className="w-9 h-9 rounded-full bg-university-accent text-white flex items-center justify-center cursor-pointer disabled:opacity-40 flex-shrink-0 hover:bg-university-accent/90"
              >
                <Send size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
      </div>
      {showAttendeesModal && post && (
        <RsvpAttendeesModal
          postId={post.id}
          rsvpCount={12}
          maxAttendees={post.maxAttendees}
          onClose={() => setShowAttendeesModal(false)}
        />
      )}
    </>
  );
}
