import { useState } from "react";
import { ExploreHeader } from "../../components/common/explore/ExploreHeader";
import { ExploreFilter } from "../../components/common/explore/ExploreFilter";
import { ExploreCategoryGrid } from "../../components/common/explore/ExploreCategoryGrid";
import { ExploreClubGrid } from "../../components/common/explore/ExploreClubGrid";

function Explore() {
  const [search, setSearch] = useState("");

  return (
    <div className="p-8">
      <div className="mb-8 flex flex-col gap-6 rounded-3xl bg-white/70 p-6 shadow-sm backdrop-blur">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <ExploreHeader title="Explore Clubs" />
          <ExploreFilter value={search} onChange={setSearch} onFilterClick={() => undefined} />
        </div>

        <p className="text-sm text-muted-foreground">Browse and discover clubs by category.</p>
      </div>

      <div className="space-y-8">
        <ExploreCategoryGrid />
        <ExploreClubGrid />
      </div>
    </div>
  );
}

export default Explore;
