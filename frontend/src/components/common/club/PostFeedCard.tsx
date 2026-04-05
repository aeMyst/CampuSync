import { useQuery } from "@tanstack/react-query";
import { getPostPhotos } from "@/api/post/photoApi";
import PostModal from "@/components/common/post/PostModal";
import { Calendar, MapPin } from "lucide-react";
import { useState } from "react";
import type { Post } from "@/types/post";

interface PostFeedCardProps {
  post: Post;
  isExecMember?: boolean;
  clubName?: string;
  clubImageUrl?: string;
}

export default function PostFeedCard({ post, clubName }: PostFeedCardProps) {
  const [modalOpen, setModalOpen] = useState(false);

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

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className="group relative w-full aspect-square rounded-xl overflow-hidden bg-gray-100 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.03] cursor-pointer text-left"
      >
        {/* Photo or placeholder */}
        {coverPhoto ? (
          <img src={coverPhoto} alt={post.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-university-accent/75">
            <span className="text-3xl">no photo</span>
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-200" />

        {/* Bottom info */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent px-3 py-3 pt-8">
          <p className="text-white text-sm font-semibold truncate leading-tight mb-1">
            {post.title}
          </p>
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
                    {" · "}
                    {formattedTime}
                    {formattedEndTime && ` – ${formattedEndTime}`}
                  </span>
                )}
              </span>
            </p>
          )}
        </div>
      </button>

      <PostModal
        postId={modalOpen ? post.id : null}
        ownerName={clubName}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}