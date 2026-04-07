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
    <div
      onClick={onClick}
      className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:border-university-accent/40 hover:shadow-md transition-all cursor-pointer group"
    >
      {/* Photo */}
      <div className="relative w-full aspect-video bg-black flex items-center justify-center overflow-hidden">
        {coverPhoto ? (
          <img
            src={coverPhoto}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-university-accent/20 to-university-accent/5 flex items-center justify-center">
            <Calendar size={32} className="text-university-accent/30" />
          </div>
        )}
        {/* Date badge */}
        <div className="absolute top-3 left-3 bg-white rounded-xl px-2.5 py-1.5 shadow-sm text-center">
          <p className="text-xs font-bold text-university-accent uppercase leading-none">
            {startDate.toLocaleDateString("en-US", { month: "short" })}
          </p>
          <p className="text-lg font-black text-gray-900 leading-tight">
            {startDate.getDate()}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-1.5">
        <p className="text-sm font-bold text-gray-900 line-clamp-1">{event.title}</p>

        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <Calendar size={11} className="text-university-accent flex-shrink-0" />
          {startDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          {event.eventEndAt && (
            <> – {new Date(event.eventEndAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</>
          )}
        </div>

        {event.location && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <MapPin size={11} className="text-university-accent flex-shrink-0" />
            {event.location}
          </div>
        )}

        {club?.name && (
          <p className="text-xs text-gray-400 font-medium">{club.name}</p>
        )}

        {tags.length > 0 && (
          <div className="flex gap-1 flex-wrap pt-1">
            {tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-university-accent/15 text-university-accent font-medium capitalize">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}