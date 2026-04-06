import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import type { Club, ClubMembershipRole } from "@/types/club";

const roleLabel: Record<ClubMembershipRole, string> = {
  CLUB_PRESIDENT: "President",
  CLUB_EXEC: "Executive",
  CLUB_MEMBER: "Member",
  FOLLOWING: "Following",
};

interface ClubCardProps {
  club: Club;
  /**
   * "card"  — standalone card with border, background and shadow (default).
   * "row"   — flat list-row style for use inside a section card; hides the role badge.
   */
  variant?: "card" | "row";
}

export function ClubCard({ club, variant = "card" }: ClubCardProps) {
  const initials = club.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const isExec = club.role === "CLUB_PRESIDENT" || club.role === "CLUB_EXEC";
  const clubPath = isExec ? `/exec/club/${club.id}` : `/student/club/${club.id}`;

  if (variant === "row") {
    return (
      <Link to={clubPath} className="block">
        <div className="flex items-center gap-4 px-6 py-4 hover:bg-university-accent/5 transition-colors">
          <div className="h-10 w-10 shrink-0 rounded-full overflow-hidden border border-university-accent/20 bg-university-accent flex items-center justify-center">
            {club.logoUrl ? (
              <img src={club.logoUrl} alt={club.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-white font-bold text-xs leading-none">{initials}</span>
            )}
          </div>
          <p className="min-w-0 flex-1 truncate font-semibold text-sm text-gray-800">
            {club.name}
          </p>
          <ChevronRight size={16} className="shrink-0 text-university-accent/40" />
        </div>
      </Link>
    );
  }

  return (
    <Link to={clubPath} className="block">
      <div className="flex items-center gap-4 rounded-xl border border-[var(--color-coral)]/30 bg-white p-4 hover:shadow-md hover:border-[var(--color-coral)]/60 transition-all">
        <div className="h-12 w-12 shrink-0 rounded-full overflow-hidden border border-university-accent/20 bg-university-accent flex items-center justify-center">
          {club.logoUrl ? (
            <img src={club.logoUrl} alt={club.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-white font-bold text-sm leading-none">{initials}</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-gray-800">{club.name}</p>
          <Badge variant="outline" className="mt-1 border-[var(--color-coral)]/50 text-[var(--color-coral)] text-xs">
            {club.role ? roleLabel[club.role] : "Member"}
          </Badge>
        </div>
      </div>
    </Link>
  );
}
