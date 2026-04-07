import { useQuery } from "@tanstack/react-query";
import { getPostPhotos } from "@/api/post/photoApi";
import PostModal from "@/components/common/post/PostModal";
import RsvpSection from "@/components/common/post/RsvpSection";
import RsvpAttendeesModal from "@/components/common/post/RsvpAttendeesModal";
import { CreateClubPost } from "@/components/exec/CreateClubPost";
import { Calendar, MapPin, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import type { Post } from "@/types/post";
import { useDeletePost } from "@/hooks/post/usePostMutations";

interface PostFeedCardProps {
  post: Post;
  isExecMember?: boolean;
  clubName?: string;
  clubImageUrl?: string;
}

export default function PostFeedCard({ post, isExecMember, clubName, clubImageUrl }: PostFeedCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showAttendeesModal, setShowAttendeesModal] = useState(false);
  const deletePost = useDeletePost();

  const { data: photos = [] } = useQuery({
    queryKey: ["photos", post.id],
    queryFn: () => getPostPhotos(post.id),
    staleTime: 1000 * 60 * 5,
  });

  const coverPhoto = photos[0]?.url ?? null;

  const formattedDate = post.eventStartAt
    ? new Date(post.eventStartAt).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const formattedTime = post.eventStartAt
    ? new Date(post.eventStartAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const formattedEndTime = post.eventEndAt
    ? new Date(post.eventEndAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const handleDelete = () => {
    deletePost.mutate(
      { ownerType: post.ownerType, ownerId: post.ownerId, id: post.id },
      {
        onSuccess: () => setConfirmDelete(false),
        onError: (error) => console.error("Delete failed:", error),
      },
    );
  };

  return (
    <>
      {/* Card */}
      <div className="group relative w-full aspect-square rounded-xl overflow-hidden bg-gray-100 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.03] cursor-pointer">
        {/* Clickable area — opens post modal */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => setModalOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setModalOpen(true);
            }
          }}
          className="absolute inset-0 w-full h-full text-left"
        >
          {coverPhoto ? (
            <img src={coverPhoto} alt={post.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-university-accent/75">
              <span className="text-white/50 text-sm">No photo</span>
            </div>
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-200" />

          {/* Bottom info */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent px-3 py-3 pt-8">
            <p className="text-white text-sm font-semibold truncate leading-tight mb-1">{post.title}</p>
            {post.location && (
              <p className="text-white/80 text-xs flex items-center gap-1 truncate mb-0.5">
                <MapPin size={10} className="flex-shrink-0" />
                {post.location}
              </p>
            )}
            {formattedDate && (
              <p className="text-white/80 text-xs flex items-center gap-1">
                <Calendar size={10} className="flex-shrink-0" />
                <span>
                  {formattedDate}
                  {formattedTime && (
                    <span className="text-white/60">
                      {" · "}{formattedTime}
                      {formattedEndTime && ` – ${formattedEndTime}`}
                    </span>
                  )}
                </span>
              </p>
            )}
            {post.eventStartAt && (
              <div
                className="mt-2 w-full min-w-0 rounded-md bg-white/95 px-2 py-1"
                onClick={(e) => e.stopPropagation()}
              >
                <RsvpSection
                  postId={post.id}
                  ownerId={post.ownerId}
                  maxAttendees={post.maxAttendees}
                  isExec={Boolean(isExecMember)}
                  onSeeAttendees={() => setShowAttendeesModal(true)}
                  compactCount
                  eventTitle={post.title}
                  eventStartAt={post.eventStartAt}
                  eventEndAt={post.eventEndAt}
                  location={post.location}
                />
              </div>
            )}
          </div>
        </div>

        {/* Exec action buttons */}
        {isExecMember && post.status !== "PUBLISHED" && (
            <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setEditOpen(true); }}
              className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-700 hover:text-university-accent flex items-center justify-center shadow-sm transition-all cursor-pointer"
              aria-label="Edit post"
            >
              <Pencil size={14} />
            </button>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setConfirmDelete(true); }}
              className="w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-700 hover:text-red-500 flex items-center justify-center shadow-sm transition-all cursor-pointer"
              aria-label="Delete post"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Post modal */}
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

      {/* Edit modal */}
      {isExecMember && post.status !== "PUBLISHED" && (
        <CreateClubPost
          open={editOpen}
          onOpenChange={setEditOpen}
          clubId={post.ownerId}
          clubName={clubName ?? ""}
          clubImageUrl={clubImageUrl}
          initialPost={post}
          initialPhotoUrl={coverPhoto ?? undefined}
        />
      )}

      {/* Delete confirmation */}
      {confirmDelete && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setConfirmDelete(false)}
        >
          <div
            className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold text-gray-900">Delete Post?</h2>
            <p className="text-sm text-gray-600">
              Are you sure you want to delete <span className="font-semibold">{post.title}</span>? This cannot be undone.
            </p>
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => setConfirmDelete(false)}
                className="flex-1 py-2 bg-gray-100 text-sm rounded-lg cursor-pointer hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deletePost.isPending}
                className="flex-1 py-2 bg-red-500 text-white text-sm rounded-lg cursor-pointer hover:bg-red-600 transition-colors disabled:opacity-60"
              >
                {deletePost.isPending ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}