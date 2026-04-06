import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
}

export function ClubCard({ club }: ClubCardProps) {
  const initials = club.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const isExec = club.role === "CLUB_PRESIDENT" || club.role === "CLUB_EXEC";
  const clubPath = isExec ? `/exec/club/${club.id}` : `/student/club/${club.id}`;

  return (
    <Link to={clubPath} className="block">
    <div className="flex items-center gap-4 rounded-xl border border-[var(--color-coral)]/30 bg-white p-4 hover:shadow-md hover:border-[var(--color-coral)]/60 transition-all">
      <Avatar className="h-12 w-12 shrink-0">
        <AvatarImage src={club.logoUrl} alt={club.name} />
        <AvatarFallback className="bg-[var(--color-light-coral)] text-[var(--color-coral)] font-semibold">
          {initials}
        </AvatarFallback>
      </Avatar>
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
