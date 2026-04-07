import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Calendar, ChevronLeft, ChevronRight, ExternalLink, MapPin, MessageSquare, Plus } from "lucide-react";
import EmojiPicker, { type EmojiClickData, Theme } from "emoji-picker-react";
import { getPostPhotos } from "@/api/post/photoApi";
import { getClubById } from "@/api/club/clubApi";
import { useReactions, useAddReaction, useRemoveReaction } from "@/hooks/post/useReactions";
import { useComments } from "@/hooks/post/useComments";
import { useUserMemberships } from "@/hooks/user/useUserMemberships";
import { ClubMembershipRole } from "@/types/club";
import PostModal from "@/components/common/post/PostModal";
import RsvpSection from "@/components/common/post/RsvpSection";
import RsvpAttendeesModal from "@/components/common/post/RsvpAttendeesModal";
import type { Post } from "@/types/post";

interface FeedCardProps {
  post: Post;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getPostAge(createdAt: string): string {
  const diffMs = Date.now() - new Date(createdAt).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d`;
  return `${Math.floor(diffDays / 30)}mo`;
}

function getEventStatus(
  eventStartAt: string,
  eventEndAt: string | null,
): {
  label: string;
  className: string;
} {
  const now = new Date();
  const start = new Date(eventStartAt);
  const end = eventEndAt ? new Date(eventEndAt) : null;

  if (now >= start && (!end || now <= end)) {
    return { label: "Happening Now", className: "bg-university-accent/25 text-university-accent border border-university-accent/10" };
  }
  if (end ? now > end : now > start) {
    return { label: "Past Event", className: "bg-university-accent/25 text-university-accent border border-university-accent/10" };
  }

  const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const diffDays = Math.round((startDay.getTime() - nowDay.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return { label: "Today", className: "bg-university-accent/25 text-university-accent border border-university-accent" };
  if (diffDays === 1) return { label: "Tomorrow", className: "bg-university-accent/25 text-university-accent border border-university-accent" };
  if (diffDays <= 7) return { label: `In ${diffDays} days`, className: "bg-university-accent/25 text-university-accent border border-university-accent" };
  if (diffDays <= 30) return { label: `In ${Math.ceil(diffDays / 7)} week${Math.ceil(diffDays / 7) > 1 ? "s" : ""}`, className: "bg-university-accent/25 text-university-accent border border-university-accent" };

  return {
    label: start.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    className: "bg-university-accent/25 text-university-accent border border-university-accent/10",
  };
}

export default function FeedCard({ post }: FeedCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [showAttendeesModal, setShowAttendeesModal] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  const { data: photos = [] } = useQuery({
    queryKey: ["photos", post.id],
    queryFn: () => getPostPhotos(post.id),
    staleTime: 1000 * 60 * 5,
  });

  const { data: club } = useQuery({
    queryKey: ["club", post.ownerId],
    queryFn: () => getClubById(post.ownerId),
    staleTime: 1000 * 60 * 10,
  });

  const { data: reactions = [] } = useReactions(post.id);
  const { data: comments = [] } = useComments(post.id);
  const { data: memberships } = useUserMemberships();
  const addReaction = useAddReaction();
  const removeReaction = useRemoveReaction();

  const clubName = club?.name ?? "Club";
  const isExec = memberships?.clubMemberships.some(
    (membership) =>
      membership.clubId === post.ownerId &&
      (membership.role === ClubMembershipRole.CLUB_EXEC ||
        membership.role === ClubMembershipRole.CLUB_PRESIDENT),
  ) ?? false;

  const eventStatus = post.eventStartAt ? getEventStatus(post.eventStartAt, post.eventEndAt) : null;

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

  const handleReaction = (emoji: string) => {
    const existing = reactions.find((r) => r.emoji === emoji);
    if (existing?.didReact) {
      removeReaction.mutate({ postId: post.id, emoji });
    } else {
      addReaction.mutate({ postId: post.id, body: { emoji } });
    }
  };

  const handleEmojiPick = (emojiData: EmojiClickData) => {
    setIsPickerOpen(false);
    handleReaction(emojiData.emoji);
  };

  return (
    <>
      <div className="bg-white border-b border-gray-200 w-full pb-4 mb-2">
        {/* ── Header ─────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-4 py-3">
          <Link
            to={`/student/club/${post.ownerId}`}
            className="flex items-center gap-2.5"
          >
            <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 border border-gray-200 ring-2 ring-university-accent/30">
              {club?.logoUrl ? (
                <img
                  src={club.logoUrl}
                  alt={clubName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-university-accent flex items-center justify-center text-white text-xs font-bold">{getInitials(clubName)}</div>
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900 leading-tight">{clubName}</p>
              <p className="text-xs text-gray-400">{getPostAge(post.createdAt)}</p>
            </div>
          </Link>
          {eventStatus && <span className={`text-xs font-semibold px-3 py-1 rounded-full ${eventStatus.className}`}>{eventStatus.label}</span>}
        </div>

        {/* ── Photo carousel ─────────────────────────────────── */}
        <div
          className="relative w-full overflow-hidden"
          style={{ aspectRatio: "1/1" }}
        >
          {photos.length === 0 ? (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gray-100 text-gray-400">
              <p className="text-sm font-medium">No image</p>
            </div>
          ) : (
            <>
              <img
                src={photos[photoIndex]?.url}
                alt={post.title}
                className="w-full h-full object-cover"
              />
              {photos.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setPhotoIndex((i) => Math.max(0, i - 1));
                    }}
                    disabled={photoIndex === 0}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setPhotoIndex((i) => Math.min(photos.length - 1, i + 1));
                    }}
                    disabled={photoIndex === photos.length - 1}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronRight size={16} />
                  </button>
                  <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
                    {photos.map((_, i) => (
                      <button
                        key={i}
                        onClick={(e) => {
                          e.stopPropagation();
                          setPhotoIndex(i);
                        }}
                        className={`w-1.5 h-1.5 rounded-full transition-colors cursor-pointer ${i === photoIndex ? "bg-white" : "bg-white/40"}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>

        {/* ── Reactions ──────────────────────────────────────── */}
        <div className="pt-4 pb-2">
          <div className="flex items-center gap-2 flex-wrap">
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
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 z-50 mb-2">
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
        </div>

        {/* ── Post content ───────────────────────────────────── */}
        <div className="px-4 pb-1 space-y-1.5">
          <p className="text-sm font-bold text-gray-900">{post.title}</p>

          {post.eventStartAt && (
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <Calendar
                size={11}
                className="text-university-accent flex-shrink-0"
              />
              {new Date(post.eventStartAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
              {" · "}
              {new Date(post.eventStartAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              {post.eventEndAt && (
                <>
                  {" "}
                  {" – "}
                  {new Date(post.eventEndAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </>
              )}
            </p>
          )}

          {post.location && (
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <MapPin
                size={12}
                className="text-university-accent flex-shrink-0"
              />
              {post.location}
            </p>
          )}

          {post.content && (
            <p className="text-sm text-gray-700 leading-relaxed">
              <span className="font-semibold text-gray-900">{clubName} </span>
              <span className="line-clamp-2">{post.content}</span>
            </p>
          )}

          {post.links && post.links.length > 0 && (
            <div className="space-y-1 pt-0.5">
              {post.links.map((link, i) => (
                <a
                  key={i}
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-university-accent hover:underline truncate"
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

          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-university-accent transition-colors cursor-pointer pt-0.5"
          >
            <MessageSquare size={12} />
            {comments.length > 0 ? `View all ${comments.length} comment${comments.length !== 1 ? "s" : ""}` : "Add a comment…"}
          </button>

          {post.eventStartAt && (
            <div className="pt-1">
              <RsvpSection
                postId={post.id}
                ownerId={post.ownerId}
                maxAttendees={post.maxAttendees}
                isExec={isExec}
                onSeeAttendees={() => setShowAttendeesModal(true)}
                eventTitle={post.title}
                eventStartAt={post.eventStartAt}
                eventEndAt={post.eventEndAt}
                location={post.location}
              />
            </div>
          )}
        </div>
      </div>

      <PostModal
        postId={modalOpen ? post.id : null}
        ownerName={clubName}
        onClose={() => setModalOpen(false)}
      />
      {showAttendeesModal && (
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
