import { Button } from "@/components/ui/button";
import { Plus, Users } from "lucide-react";

function MyClubs() {
  return (
    <div className="min-h-screen bg-[var(--color-light-coral)]/30 p-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--color-coral)]">
            <Users size={28} />
            My Clubs
          </h1>
          <Button variant="outline" className="border-[var(--color-coral)] text-[var(--color-coral)] hover:bg-[var(--color-coral)] hover:text-white">
            <Plus size={16} className="mr-1" />
            Create Club
          </Button>
        </div>
      </div>
    </div>
  );
}

export default MyClubs;
