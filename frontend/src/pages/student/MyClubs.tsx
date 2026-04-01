import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ClubCard } from "@/components/common/club/ClubCard";
import { CreateClubModal } from "@/components/common/club/CreateClubModal";
import type { Club } from "@/types/club";
import { Plus, Users } from "lucide-react";

// TODO: fetch from GET /api/users/me/memberships — ClubMembershipEntry[]
const clubs: Club[] = [];

function MyClubs() {
  const [createOpen, setCreateOpen] = useState(false);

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
          {clubs.length === 0 ? (
            <p className="mt-16 text-center text-sm text-[var(--color-coral)]/70">
              You haven't joined any clubs yet. Explore to find one!
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {clubs.map((club) => (
                <ClubCard key={club.id} club={club} />
              ))}
            </div>
          )}
        </div>
      </div>
      <CreateClubModal open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}

export default MyClubs;
