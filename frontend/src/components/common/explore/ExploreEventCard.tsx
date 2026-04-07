import { useQuery } from "@tanstack/react-query";
import { Calendar, MapPin } from "lucide-react";
import { getPostPhotos } from "@/api/post/photoApi";
import { getClubById } from "@/api/club/clubApi";

type ExploreEventCardProps = {
  event: {
    id: string;
    title: string;
    ownerId: string;
    eventStartAt: string;
    eventEndAt?: string | null;
    location?: string | null;
  };
  tags: string[];
  onClick: () => void;
};

export function ExploreEventCard({ event, tags, onClick }: ExploreEventCardProps) {
  const { data: photos = [] } = useQuery({
    queryKey: ["photos", event.id],
    queryFn: () => getPostPhotos(event.id),
    staleTime: 1000 * 60 * 5,
  });

  const { data: club } = useQuery({
    queryKey: ["club", event.ownerId],
    queryFn: () => getClubById(event.ownerId),
    staleTime: 1000 * 60 * 10,
  });

  const coverPhoto = photos[0]?.url ?? null;
  const startDate = new Date(event.eventStartAt);

  return (
    <div className="group relative w-full aspect-square rounded-xl overflow-hidden bg-gray-100 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.03] cursor-pointer">
      {/* Clickable area */}
      <div
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick();
          }
        }}
        className="absolute inset-0 w-full h-full"
      >
        {/* Photo or placeholder */}
        {coverPhoto ? (
          <img src={coverPhoto} alt={event.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-university-accent/75">
            <Calendar size={32} className="text-white/50" />
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-200" />

        {/* Bottom info gradient */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent px-3 py-3 pt-8">
          <p className="text-white text-sm font-semibold truncate leading-tight mb-1">
            {event.title}
          </p>

          {event.location && (
            <p className="text-white/80 text-xs flex items-center gap-1 truncate mb-0.5">
              <MapPin size={10} className="flex-shrink-0" />
              {event.location}
            </p>
          )}

          <p className="text-white/80 text-xs flex items-center gap-1">
            <Calendar size={10} className="flex-shrink-0" />
            <span>
              {startDate.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
              <span className="text-white/60">
                {" · "}
                {startDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                {event.eventEndAt && (
                  ` – ${new Date(event.eventEndAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                )}
              </span>
            </span>
          </p>

          {club?.name && (
            <p className="text-white/60 text-xs mt-0.5 truncate">{club.name}</p>
          )}

          {tags.length > 0 && (
            <div className="flex gap-1 flex-wrap mt-1.5">
              {tags.slice(0, 2).map((tag) => (
                <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-white/20 text-white font-medium capitalize">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Date badge — top left */}
        <div className="absolute top-2 left-2 bg-white rounded-xl px-2.5 py-1.5 shadow-sm text-center">
          <p className="text-xs font-bold text-university-accent uppercase leading-none">
            {startDate.toLocaleDateString("en-US", { month: "short" })}
          </p>
          <p className="text-lg font-black text-gray-900 leading-tight">
            {startDate.getDate()}
          </p>
        </div>
      </div>
    </div>
  );
}