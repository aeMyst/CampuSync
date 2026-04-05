import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ClubCard } from "@/components/common/club/ClubCard";
import { CreateClubModal } from "@/components/common/club/CreateClubModal";
import { useUserMemberships } from "@/hooks/user/useUserMemberships";
import { useClubs } from "@/hooks/club/useClubs";
import { useAuth } from "@/context/AuthContext";
import type { Club, ClubMembershipRole } from "@/types/club";
import { Clock, Plus, Users } from "lucide-react";

const ROLE_SECTIONS: { role: ClubMembershipRole; label: string }[] = [
  { role: "CLUB_PRESIDENT", label: "President" },
  { role: "CLUB_EXEC", label: "Executive Member" },
  { role: "CLUB_MEMBER", label: "Member" },
];

function MyClubs() {
  const [createOpen, setCreateOpen] = useState(false);
  const { data: memberships, isLoading } = useUserMemberships();
  const { user } = useAuth();
  const { data: allPendingClubs = [] } = useClubs({ status: "PENDING" });

  const pendingClubs = allPendingClubs.filter(
    (c) => c.requestedUserId === user?.userId,
  );
  const pendingClubIds = new Set(pendingClubs.map((c) => c.id));

  const clubs: Club[] = memberships?.clubMemberships
    .filter((m) => !pendingClubIds.has(m.clubId))
    .map((m) => ({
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
    })) ?? [];

  const hasContent = clubs.length > 0 || pendingClubs.length > 0;

  return (
    <div className="p-4 sm:p-6 min-h-screen">
      <div className="rounded-2xl bg-[var(--color-light-coral)]/40 p-4 sm:p-6 min-h-[calc(100vh-2rem)]">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--color-coral)]">
            <Users size={26} />
            My Clubs
          </h1>
          <Button onClick={() => setCreateOpen(true)} className="bg-white border border-[var(--color-coral)] text-[var(--color-coral)] hover:bg-[var(--color-coral)] hover:text-white px-5 py-2 text-sm font-semibold shadow-sm">
            <Plus size={16} className="mr-1" />
            Create Club
          </Button>
        </div>

        {/* Club list panel */}
        <div className="rounded-2xl bg-[var(--color-light-coral)]/50 border border-[var(--color-coral)]/20 p-4 min-h-[300px]">
          {isLoading ? (
            <p className="mt-16 text-center text-sm text-[var(--color-coral)]/70">Loading clubs...</p>
          ) : !hasContent ? (
            <p className="mt-16 text-center text-sm text-[var(--color-coral)]/70">
              You haven't joined any clubs yet. Explore to find one!
            </p>
          ) : (
            <div className="flex flex-col gap-6">
              {/* Approved clubs grouped by role */}
              {ROLE_SECTIONS.map(({ role, label }) => {
                const group = clubs.filter((c) => c.role === role);
                if (group.length === 0) return null;
                return (
                  <div key={role}>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-coral)]/70">
                      {label}
                    </p>
                    <div className="flex flex-col gap-3">
                      {group.map((club) => (
                        <ClubCard key={club.id} club={club} />
                      ))}
                    </div>
                  </div>
                );
              })}

              {/* Pending club requests */}
              {pendingClubs.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-600">
                    Pending Approval
                  </p>
                  <div className="flex flex-col gap-3">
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
                          className="flex items-center gap-4 rounded-xl border border-amber-200 bg-amber-50 p-4 opacity-80"
                        >
                          <Avatar className="h-12 w-12 shrink-0">
                            <AvatarImage src={club.logoUrl} alt={club.name} />
                            <AvatarFallback className="bg-amber-100 text-amber-700 font-semibold">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-gray-800">{club.name}</p>
                            <span className="mt-1 inline-flex items-center gap-1 text-xs text-amber-600 font-medium">
                              <Clock size={11} />
                              Pending SU approval
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <CreateClubModal open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}

export default MyClubs;

