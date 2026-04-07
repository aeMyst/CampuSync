import { useNavigate } from "react-router-dom";

function getInitials(name: string) {
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

type ExploreClubCardProps = {
  club: {
    id: string;
    name: string;
    acronym?: string | null;
    description?: string | null;
    logoUrl?: string | null;
  };
  tags: string[];
  index: number;
};

export function ExploreClubCard({ club, tags }: ExploreClubCardProps) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/student/club/${club.id}`)}
      className="bg-white border border-gray-100 rounded-2xl p-5 hover:border-university-accent/40 hover:shadow-md transition-all cursor-pointer group"
    >
      <div className="flex items-start gap-3 mb-3">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0 overflow-hidden bg-university-accent text-white">
          {club.logoUrl ? (
            <img src={club.logoUrl} alt={club.name} className="w-full h-full object-cover rounded-xl" />
          ) : (
            getInitials(club.name)
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-gray-900 truncate group-hover:text-university-accent transition-colors">
            {club.name}
          </p>
          {club.acronym && <p className="text-xs text-gray-400">{club.acronym}</p>}
        </div>
      </div>

      {club.description && (
        <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-3">
          {club.description}
        </p>
      )}

      {tags.length > 0 && (
        <div className="flex gap-1 flex-wrap">
          {tags.slice(0, 3).map((tag) => (
            <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-university-accent/15 text-university-accent font-medium capitalize">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}