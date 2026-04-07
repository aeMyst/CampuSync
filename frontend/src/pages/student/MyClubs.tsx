import { useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ClubCard } from "@/components/common/club/ClubCard";
import { CreateClubModal } from "@/components/common/club/CreateClubModal";
import { useUserMemberships } from "@/hooks/user/useUserMemberships";
import { useClubs } from "@/hooks/club/useClubs";
import { getClub } from "@/api/club/clubApi";
import { useAuth } from "@/context/AuthContext";
import type { Club, ClubMembershipRole } from "@/types/club";
import { Clock, MapPin, Plus } from "lucide-react";

const ROLE_SECTIONS: { role: ClubMembershipRole; label: string }[] = [
  { role: "CLUB_PRESIDENT", label: "President" },
  { role: "CLUB_EXEC", label: "Executive Member" },
  { role: "CLUB_MEMBER", label: "Member" },
];

function MyClubs() {
  const [createOpen, setCreateOpen] = useState(false);
  const { data: memberships, isLoading } = useUserMemberships();
  const { user } = useAuth();
  const { universityId } = useAuth();
  const { data: allPendingClubs = [] } = useClubs({ universityId: universityId ?? undefined, status: "PENDING" });

  const pendingClubs = allPendingClubs.filter((c) => c.requestedUserId === user?.userId);
  const pendingClubIds = new Set(pendingClubs.map((c) => c.id));

  const membershipEntries = memberships?.clubMemberships.filter((m) => !pendingClubIds.has(m.clubId)) ?? [];

  // Fetch each club individually — same cache key as useClub(id), so logo data
  // is shared with ClubProfile and always includes logoUrl from the backend.
  const clubQueries = useQueries({
    queries: membershipEntries.map((m) => ({
      queryKey: ["clubs", m.clubId] as const,
      queryFn: () => getClub(m.clubId),
      staleTime: 5 * 60_000,
    })),
  });

  const clubs: Club[] = membershipEntries.map((m, i) => ({
    id: m.clubId,
    name: m.clubName,
    role: m.role as ClubMembershipRole,
    description: null,
    studentUnionId: "",
    status: "APPROVED" as const,
    requestedUserId: "",
    denyReason: null,
    discordUrl: null,
    linkedinUrl: null,
    instagramUrl: null,
    externalUrl: null,
    logoUrl: clubQueries[i]?.data?.logoUrl ?? undefined,
  }));

  const hasContent = clubs.length > 0 || pendingClubs.length > 0;

  return (
    <div className="p-4 sm:p-6 min-h-screen">
      <div className="mx-auto max-w-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-foreground">
            <MapPin size={26} />
            My Clubs
          </h1>
          <Button
            onClick={() => setCreateOpen(true)}
            className="bg-white border border-university-accent text-university-accent hover:bg-university-accent hover:text-white px-5 py-2 text-sm font-semibold shadow-sm"
          >
            <Plus
              size={16}
              className="mr-1"
            />
            Create Club
          </Button>
        </div>

        {/* Loading skeleton */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-[68px] rounded-2xl bg-university-accent/10 animate-pulse"
              />
            ))}
          </div>
        ) : !hasContent ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-university-accent/50">
            <MapPin
              size={48}
              strokeWidth={1.5}
            />
            <p className="text-sm font-medium">You haven't joined any clubs yet.</p>
            <p className="text-xs">Explore to find one!</p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Pending club requests — shown first */}
            {pendingClubs.length > 0 && (
              <div className="overflow-hidden rounded-2xl border-2 border-pending-border/60 bg-white shadow-[0_4px_24px_-8px_rgba(245,158,11,0.15)]">
                {/* Section header */}
                <div className="flex items-center justify-between border-b-2 border-pending-border/60 bg-gradient-to-br from-pending-subtle/50 to-pending-subtle/30 px-6 py-4">
                  <span className="text-sm font-semibold uppercase tracking-wide text-pending-fg">Pending Approval</span>
                  <span className="rounded-full bg-pending-subtle px-2.5 py-0.5 text-xs font-semibold text-pending-fg">{pendingClubs.length}</span>
                </div>
                {/* Pending rows */}
                <div className="divide-y divide-pending-subtle">
                  {pendingClubs.map((club) => {
                    const initials = club.name
                      .split(" ")
                      .map((w) => w[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase();
                    return (
                      <div
                        key={club.id}
                        className="flex items-center gap-4 px-6 py-4 opacity-80"
                      >
                        <div className="h-10 w-10 shrink-0 rounded-full overflow-hidden bg-pending border border-pending-border/40 flex items-center justify-center">
                          {club.logoUrl ? (
                            <img
                              src={club.logoUrl}
                              alt={club.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-white font-bold text-xs leading-none">{initials}</span>
                          )}
                        </div>
                        <p className="min-w-0 flex-1 truncate font-semibold text-sm text-foreground">{club.name}</p>
                        <span className="shrink-0 inline-flex items-center gap-1.5 text-xs font-medium text-pending-fg">
                          <Clock size={12} />
                          Awaiting approval
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Approved clubs grouped by role */}
            {ROLE_SECTIONS.map(({ role, label }) => {
              const group = clubs.filter((c) => c.role === role);
              if (group.length === 0) return null;
              return (
                <div
                  key={role}
                  className="overflow-hidden rounded-2xl border-2 border-university-accent/25 bg-white shadow-[0_4px_24px_-8px_rgba(239,111,108,0.18)]"
                >
                  {/* Section header */}
                  <div className="flex items-center justify-between border-b-2 border-university-accent/15 bg-gradient-to-br from-university-accent/[0.09] to-university-accent/[0.03] px-6 py-4">
                    <span className="text-sm font-semibold uppercase tracking-wide text-university-accent">{label}</span>
                    <span className="rounded-full bg-university-accent/10 px-2.5 py-0.5 text-xs font-semibold text-university-accent">{group.length}</span>
                  </div>
                  {/* Club rows */}
                  <div className="divide-y divide-university-accent/10">
                    {group.map((club) => (
                      <ClubCard
                        key={club.id}
                        club={club}
                        variant="row"
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <CreateClubModal
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
    </div>
  );
}

export default MyClubs;
